/**
 * Deterministic IET Probability Engine.
 *
 * All probabilities, rankings, confidence labels, and template conclusions are
 * computed deterministically here — NEVER by the LLM.
 *
 * PDF numbering defects documented from "Elimination_Technique_UPSC_Prelims_2025.pdf":
 *  - IET-4 is missing in the PDF.
 *  - IET-21 is a mislabeled duplicate of IET-20.
 *  - IET-30 and IET-31 are each used twice (split here into 30a/30b and 31a/31b).
 */
import rulesData from "./rules.json";
import type { IetQuestionType } from "./parser";
import {
  IET_OPTION_LETTERS,
  IET_PROBABILITY_DISCLAIMER,
  MAX_HIT_WHY_WORDS,
  roundProbabilitiesTo100,
  truncateWords,
  type IetConfidence,
  type IetEliminationResult,
  type IetOptionLetter,
  type IetOptionProbability,
  type IetPerOption,
  type IetStatementAnalysis,
  type IetStatementHitDetail,
  type IetStatementVerdictLabel,
  type IetSubjectArea,
} from "./format";

export interface IetRuleDefinition {
  id: string;
  name: string;
  direction: "TRUE" | "FALSE" | "MIXED" | "OPTION";
  strength: "strong" | "medium" | "weak";
  level: "statement" | "option";
  domain_warning: boolean;
  pdf_reasoning: string;
  example: string;
  description: string;
  signal_words: string[];
}

export const IET_RULES_LIST: readonly IetRuleDefinition[] = rulesData as IetRuleDefinition[];
const RULES_BY_ID = new Map<string, IetRuleDefinition>(
  IET_RULES_LIST.map((r) => [r.id, r])
);

export function getIetRuleById(ruleId: string): IetRuleDefinition | undefined {
  return RULES_BY_ID.get(ruleId);
}

/**
 * Rule weights table (uncalibrated; PDF claims 60-70% overall reliability).
 * Each value is the single-rule probability magnitude P in (0.5, 0.75].
 * Hard cap: no single rule moves a statement beyond 0.75 (or below 0.25).
 */
export const IET_RULE_WEIGHTS: Readonly<Record<string, number>> = {
  // Strong (0.75)
  "IET-3": 0.75,
  "IET-10": 0.75,
  "IET-11": 0.75,
  "IET-12": 0.75,
  "IET-19": 0.75,
  "IET-20": 0.75,
  "IET-24": 0.75,

  // Medium FALSE / MIXED (0.65)
  "IET-2": 0.65,
  "IET-5": 0.65,
  "IET-7": 0.65,
  "IET-15": 0.65,
  "IET-16": 0.65,
  "IET-25": 0.65,
  "IET-27": 0.65,
  "IET-29": 0.65,
  "IET-30a": 0.65,
  "IET-30b": 0.65,
  "IET-31b": 0.65,
  "IET-N1": 0.65,

  // TRUE-direction (0.65 - 0.70)
  "IET-1": 0.66,
  "IET-17": 0.68,
  "IET-18": 0.68,
  "IET-31a": 0.68,

  // Weak (0.55 - 0.58)
  "IET-6": 0.55,
  "IET-8": 0.58,
  "IET-9": 0.58,
  "IET-22": 0.58,
  "IET-23": 0.58,
  "IET-28": 0.58,

  // Option-level structural cues
  "IET-13": 0.62,
  "IET-14": 0.62,
  "IET-26": 0.68,
};

export const SINGLE_RULE_CAP_P = 0.75;
export const STATEMENT_PROB_MIN = 0.08;
export const STATEMENT_PROB_MAX = 0.92;

export interface IetRuleHit {
  /** Statement number ("1", "2", ...) or option letter ("a", "b", "c", "d"). */
  target: string;
  rule_id: string;
  quoted_span: string;
  why: string;
  source?: "detector" | "llm";
}

export interface ProbabilityEngineInput {
  questionType: IetQuestionType;
  subject_area: IetSubjectArea;
  statements: string[];
  options: [string, string, string, string];
  hits: IetRuleHit[];
  unstableStatements?: number[];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function resolveHitDirection(rule: IetRuleDefinition, hit: IetRuleHit): 1 | -1 {
  if (rule.direction === "TRUE") return 1;
  if (rule.direction === "FALSE") return -1;
  if (rule.direction === "MIXED") {
    const text = `${hit.quoted_span} ${hit.why}`.toLowerCase();
    if (rule.id === "IET-9") {
      if (/\b(wide|wider|all-india|across|broad|general)\b/.test(text)) return 1;
      return -1;
    }
    if (rule.id === "IET-N1") {
      if (/\b(positive|successfully|success)\b/.test(text)) return 1;
      return -1;
    }
  }
  return -1;
}

function getRuleWeight(ruleId: string): number {
  const raw = IET_RULE_WEIGHTS[ruleId] ?? 0.60;
  return clamp(raw, 0.51, SINGLE_RULE_CAP_P);
}

function statementLabelFromProb(p: number): IetStatementVerdictLabel {
  if (p <= 0.35) return "likely_false";
  if (p >= 0.65) return "likely_true";
  return "uncertain";
}

function computeStatementOrEntityProbability(
  hits: IetRuleHit[],
  subjectArea: IetSubjectArea,
  isUnstable = false
): {
  p_true: number;
  conflicting_signals: boolean;
  details: IetStatementHitDetail[];
  optionLevelHits: IetStatementHitDetail[];
} {
  // Deduplicate: same rule hitting the same statement/option counts once.
  const seenRules = new Set<string>();
  const deduped: IetRuleHit[] = [];
  for (const hit of hits) {
    if (seenRules.has(hit.rule_id)) continue;
    const rule = RULES_BY_ID.get(hit.rule_id);
    if (!rule) continue;
    seenRules.add(hit.rule_id);
    deduped.push(hit);
  }

  let logOdds = 0; // prior P(true) = 0.5
  let hasTrue = false;
  let hasFalse = false;
  const details: IetStatementHitDetail[] = [];
  const optionLevelHits: IetStatementHitDetail[] = [];

  for (const hit of deduped) {
    const rule = RULES_BY_ID.get(hit.rule_id)!;
    const weight = getRuleWeight(hit.rule_id);

    // Option-level rules (IET-13, IET-14, IET-20, IET-26, IET-28) NEVER act as
    // signed statement-level hits; they are applied as option multipliers.
    if (rule.level === "option" || rule.direction === "OPTION") {
      optionLevelHits.push({
        rule_id: rule.id,
        rule_name: rule.name,
        direction: "OPTION",
        quoted_span: hit.quoted_span,
        pdf_reasoning: rule.pdf_reasoning,
        why: truncateWords(hit.why, MAX_HIT_WHY_WORDS),
        weight,
        source: hit.source,
      });
      continue;
    }

    const sign = resolveHitDirection(rule, hit);
    if (sign > 0) hasTrue = true;
    else hasFalse = true;

    const delta = sign * Math.log(weight / (1 - weight));
    logOdds += delta;

    details.push({
      rule_id: rule.id,
      rule_name: rule.name,
      direction: sign > 0 ? "TRUE" : "FALSE",
      quoted_span: hit.quoted_span,
      pdf_reasoning: rule.pdf_reasoning,
      why: truncateWords(hit.why, MAX_HIT_WHY_WORDS),
      weight,
      source: hit.source,
    });
  }

  let p = 1 / (1 + Math.exp(-logOdds));
  const conflicting_signals = hasTrue && hasFalse;

  if (conflicting_signals) {
    // Shrink 50% toward 0.5 when hits point in opposite directions.
    p = 0.5 + 0.5 * (p - 0.5);
  }

  if (subjectArea === "polity_economy") {
    // PDF warns against applying IET to Polity & Economy; shrink 40% toward 0.5.
    p = 0.5 + 0.6 * (p - 0.5);
  }

  if (isUnstable) {
    // Voting disagreement across runs: shrink 25% toward 0.5.
    p = 0.5 + 0.75 * (p - 0.5);
  }

  p = clamp(p, STATEMENT_PROB_MIN, STATEMENT_PROB_MAX);
  return { p_true: p, conflicting_signals, details, optionLevelHits };
}

/**
 * Parse a code-type option string (e.g. "1 and 3 only", "Both 1 and 2",
 * "Neither 1 nor 2", "1, 2 and 3", "Only two") into a predicate over a
 * boolean truth assignment `mask` for `numStatements` statements.
 */
export function parseCodeOptionPredicate(
  optionText: string,
  numStatements: number
): ((mask: number) => boolean) | null {
  const lower = optionText.toLowerCase().trim();

  if (/\bneither\b|\bnone of the above\b|^none$/.test(lower)) {
    return (mask) => mask === 0;
  }

  if (/\ball of the above\b|\ball three\b|\ball four\b|\ball of these\b|^all$/.test(lower)) {
    const allMask = (1 << numStatements) - 1;
    return (mask) => mask === allMask;
  }

  if (/\bonly one\b/.test(lower)) {
    return (mask) => countBits(mask, numStatements) === 1;
  }
  if (/\bonly two\b/.test(lower)) {
    return (mask) => countBits(mask, numStatements) === 2;
  }
  if (/\bonly three\b/.test(lower)) {
    return (mask) => countBits(mask, numStatements) === 3;
  }

  const nums = Array.from(lower.matchAll(/\b([1-5])\b/g))
    .map((m) => Number.parseInt(m[1], 10))
    .filter((n) => n >= 1 && n <= numStatements);

  if (nums.length > 0) {
    let targetMask = 0;
    for (const n of nums) {
      targetMask |= 1 << (n - 1);
    }
    return (mask) => mask === targetMask;
  }

  return null;
}

function countBits(mask: number, n: number): number {
  let c = 0;
  for (let i = 0; i < n; i += 1) {
    if ((mask & (1 << i)) !== 0) c += 1;
  }
  return c;
}

function assertionOptionWeight(
  optionText: string,
  statementProbs: number[]
): number {
  // Assertion questions: Statement I/II/III with relation claims ("explains Statement I").
  // Assumption: "explains" relation claims have a 0.5 prior unless a rule hits directly.
  const lower = optionText.toLowerCase();
  const numStatements = Math.max(statementProbs.length, 2);

  // Determine truth assignment probability for Statement I, II, III if mentioned.
  let truthProb = 1;
  let matchedAny = false;

  const checkRoman = (roman: string, idx: number) => {
    const p = statementProbs[idx] ?? 0.5;
    const reTrue = new RegExp(`statement[-\\s]*${roman}\\b[^,;.]*\\b(is correct|are correct|true)\\b`, "i");
    const reFalse = new RegExp(`statement[-\\s]*${roman}\\b[^,;.]*\\b(is incorrect|are incorrect|false|not correct)\\b`, "i");
    if (reFalse.test(lower)) {
      truthProb *= 1 - p;
      matchedAny = true;
    } else if (reTrue.test(lower)) {
      truthProb *= p;
      matchedAny = true;
    }
  };

  if (/both\s+statement[-\s]*ii\s+and\s+statement[-\s]*iii\s+are\s+correct/i.test(lower)) {
    truthProb *= (statementProbs[1] ?? 0.5) * (statementProbs[2] ?? 0.5);
    matchedAny = true;
  } else if (/neither\s+statement[-\s]*ii\s+nor\s+statement[-\s]*iii\s+is\s+correct/i.test(lower)) {
    truthProb *= (1 - (statementProbs[1] ?? 0.5)) * (1 - (statementProbs[2] ?? 0.5));
    matchedAny = true;
  } else if (/only\s+one\s+of\s+the\s+statements\s+ii\s+and\s+iii\s+is\s+correct/i.test(lower)) {
    const p2 = statementProbs[1] ?? 0.5;
    const p3 = statementProbs[2] ?? 0.5;
    truthProb *= p2 * (1 - p3) + (1 - p2) * p3;
    matchedAny = true;
  } else {
    for (let i = 0; i < numStatements; i += 1) {
      const roman = i === 0 ? "i" : i === 1 ? "ii" : "iii";
      checkRoman(roman, i);
    }
  }

  if (!matchedAny) {
    truthProb = 0.25;
  }

  // Relation prior = 0.5 when option makes an "explains" / "not the correct explanation" claim.
  if (/\bexplain(s|ed|ing)?\b|\bexplanation\b/.test(lower)) {
    truthProb *= 0.5;
  }

  return truthProb;
}

function buildOptionReason(
  questionType: IetQuestionType,
  optionText: string,
  statementAnalyses: IetStatementAnalysis[],
  optionHits: IetStatementHitDetail[],
  isLowProb: boolean,
  isRecommended: boolean
): string {
  if (optionHits.length > 0) {
    const first = optionHits[0];
    return `${first.rule_id}: ${first.why}`;
  }

  if (questionType === "code" && statementAnalyses.length > 0) {
    const nums = Array.from(optionText.toLowerCase().matchAll(/\b([1-5])\b/g)).map((m) =>
      Number.parseInt(m[1], 10)
    );
    const suspect = statementAnalyses.filter((s) => s.label === "likely_false");
    const includedSuspect = suspect.filter((s) => nums.includes(s.index));
    if (includedSuspect.length > 0) {
      const s = includedSuspect[0];
      const ruleId = s.hits[0]?.rule_id ? ` (${s.hits[0].rule_id})` : "";
      return `Includes Statement ${s.index}, which is likely false${ruleId}.`;
    }
    if (isRecommended) {
      return "Best aligned with statement-level IET probabilities.";
    }
    if (isLowProb) {
      return "Low combined probability from statement rules.";
    }
    return "Consistent with remaining statements; no rule eliminates it.";
  }

  if (isRecommended) {
    return "Highest IET probability among the four options.";
  }
  if (isLowProb) {
    return "Low IET probability based on rule hits.";
  }
  return "No direct IET elimination rule applies.";
}

function buildConclusion(
  statements: IetStatementAnalysis[],
  options: IetOptionProbability[],
  recommended: IetOptionLetter,
  tied: boolean,
  confidence: IetConfidence
): string {
  const sorted = [...options].sort((a, b) => a.rank - b.rank);
  const top = sorted[0];
  const second = sorted[1];

  const strongStmt = statements.find((s) => s.hits.length > 0 && s.label !== "uncertain");
  const s1 = strongStmt
    ? `Statement ${strongStmt.index} is ${strongStmt.label === "likely_false" ? "likely false" : "likely true"} (${strongStmt.hits[0].rule_id}).`
    : statements.some((s) => s.hits.length > 0)
      ? `Rule signals are weak or mixed across statements.`
      : `No strong IET rule separates the statements.`;

  const s2 = tied
    ? `Best IET pick is (${recommended.toUpperCase()}) at ${top.pct}% (tied with (${second.option.toUpperCase()})).`
    : confidence === "low"
      ? `Best IET pick is (${recommended.toUpperCase()}) (${top.pct}%), though (${second.option.toUpperCase()}) (${second.pct}%) remains close.`
      : `Best IET pick is (${recommended.toUpperCase()}) at ${top.pct}% (${confidence} confidence).`;

  return `${s1} ${s2}`;
}

export function computeIetProbabilities(input: ProbabilityEngineInput): IetEliminationResult {
  const { questionType, subject_area, statements, options, hits, unstableStatements } = input;
  const unstableSet = new Set<number>(unstableStatements ?? []);

  const statementHitsMap = new Map<number, IetRuleHit[]>();
  const optionHitsMap = new Map<IetOptionLetter, IetRuleHit[]>();
  const calculationNotes: string[] = [
    "Prior for every statement is 50% (log-odds 0); each distinct rule adds signed log-odds capped at [25%, 75%] per single rule.",
  ];

  for (const hit of hits) {
    const targetLower = hit.target.trim().toLowerCase();
    if (IET_OPTION_LETTERS.includes(targetLower as IetOptionLetter)) {
      const letter = targetLower as IetOptionLetter;
      const list = optionHitsMap.get(letter) ?? [];
      list.push(hit);
      optionHitsMap.set(letter, list);
    } else {
      const num = Number.parseInt(targetLower.replace(/[^0-9]/g, ""), 10);
      if (Number.isFinite(num) && num >= 1 && num <= Math.max(statements.length, 5)) {
        const list = statementHitsMap.get(num) ?? [];
        list.push(hit);
        statementHitsMap.set(num, list);
      }
    }
  }

  // 1. Per-statement probabilities
  const statementAnalyses: IetStatementAnalysis[] = statements.map((text, idx) => {
    const num = idx + 1;
    const stmtHits = statementHitsMap.get(num) ?? [];
    const isUnstable = unstableSet.has(num);
    const { p_true, conflicting_signals, details } = computeStatementOrEntityProbability(
      stmtHits,
      subject_area,
      isUnstable
    );
    const pct_true = Math.round(p_true * 100);
    const label = statementLabelFromProb(p_true);

    for (const d of details) {
      calculationNotes.push(
        `Statement ${num} · ${d.rule_id} (${d.direction}, weight ${(d.weight * 100).toFixed(0)}%): "${d.quoted_span}"`
      );
    }
    if (conflicting_signals) {
      calculationNotes.push(`Statement ${num} has conflicting rule signals; shrunk 50% toward 50%.`);
    }
    if (isUnstable) {
      calculationNotes.push(`Statement ${num} had unstable LLM hits across voting runs; shrunk 25% toward 50%.`);
    }

    return {
      index: num,
      text,
      p_true,
      pct_true,
      label,
      conflicting_signals,
      unstable: isUnstable,
      hits: details,
    };
  });

  if (subject_area === "polity_economy") {
    calculationNotes.push(
      "Polity/Economy domain detected: probabilities shrunk 40% toward 50% per PDF warning."
    );
  }

  // 2. Option raw weights
  let rawWeights: [number, number, number, number] = [0.25, 0.25, 0.25, 0.25];
  const optionHitDetailsMap = new Map<IetOptionLetter, IetStatementHitDetail[]>();

  if (questionType === "code" && statementAnalyses.length >= 1 && statementAnalyses.length <= 5) {
    const n = statementAnalyses.length;
    const totalMasks = 1 << n;
    const predicates = options.map((opt) => parseCodeOptionPredicate(opt, n));

    if (predicates.every((p) => p !== null)) {
      const weights: [number, number, number, number] = [0, 0, 0, 0];
      for (let mask = 0; mask < totalMasks; mask += 1) {
        let prob = 1;
        for (let i = 0; i < n; i += 1) {
          const p_i = statementAnalyses[i].p_true;
          prob *= (mask & (1 << i)) !== 0 ? p_i : 1 - p_i;
        }
        for (let o = 0; o < 4; o += 1) {
          if (predicates[o]!(mask)) {
            weights[o] += prob;
          }
        }
      }
      rawWeights = weights;
    }

    // Option-level rules:
    // Note: IET-28 (common statement) is already captured by the truth-table enumeration above,
    // so we do NOT double-count it as a multiplier; we only note it in calculationNotes.
    for (let o = 0; o < 4; o += 1) {
      const letter = IET_OPTION_LETTERS[o];
      const optHits = optionHitsMap.get(letter) ?? [];
      const { p_true, details } = computeStatementOrEntityProbability(optHits, subject_area);
      optionHitDetailsMap.set(letter, details);
      for (const d of details) {
        if (d.rule_id === "IET-28") {
          calculationNotes.push(`Option (${letter.toUpperCase()}) · IET-28 noted (already reflected in truth-table enumeration).`);
        } else if (d.rule_id === "IET-13" || d.rule_id === "IET-14") {
          rawWeights[o] *= 1.12;
          calculationNotes.push(`Option (${letter.toUpperCase()}) · ${d.rule_id} look-alike/opposite boost (×1.12).`);
        } else {
          // Direct option hit multiplier
          rawWeights[o] *= p_true / 0.5;
          calculationNotes.push(`Option (${letter.toUpperCase()}) · ${d.rule_id} (${d.direction}, weight ${(d.weight * 100).toFixed(0)}%).`);
        }
      }
    }
  } else if (questionType === "assertion" && statementAnalyses.length >= 2) {
    const stmtProbs = statementAnalyses.map((s) => s.p_true);
    rawWeights = options.map((opt) => assertionOptionWeight(opt, stmtProbs)) as [
      number,
      number,
      number,
      number,
    ];
    for (let o = 0; o < 4; o += 1) {
      const letter = IET_OPTION_LETTERS[o];
      const optHits = optionHitsMap.get(letter) ?? [];
      const { p_true, details } = computeStatementOrEntityProbability(optHits, subject_area);
      optionHitDetailsMap.set(letter, details);
      if (details.length > 0) {
        rawWeights[o] *= p_true / 0.5;
      }
    }
  } else {
    // Standard 4-option question
    rawWeights = IET_OPTION_LETTERS.map((letter) => {
      const optHits = optionHitsMap.get(letter) ?? [];
      const { p_true, details, optionLevelHits } = computeStatementOrEntityProbability(
        optHits,
        subject_area
      );
      optionHitDetailsMap.set(letter, [...details, ...optionLevelHits]);
      for (const d of details) {
        calculationNotes.push(
          `Option (${letter.toUpperCase()}) · ${d.rule_id} (${d.direction}, weight ${(d.weight * 100).toFixed(0)}%): "${d.quoted_span}"`
        );
      }
      return p_true;
    }) as [number, number, number, number];

    // Apply option-level rules (IET-13 opposite, IET-14 look-alike, IET-20, IET-26)
    // as multipliers rather than signed statement-level hits.
    for (const pairRule of ["IET-13", "IET-14"] as const) {
      const affected = IET_OPTION_LETTERS.map((letter, idx) => ({
        idx,
        letter,
        has: (optionHitDetailsMap.get(letter) ?? []).some((h) => h.rule_id === pairRule),
      }));
      const count = affected.filter((a) => a.has).length;
      if (count >= 1 && count < 4) {
        for (const a of affected) {
          rawWeights[a.idx] *= a.has ? 1.35 : 0.8;
        }
        calculationNotes.push(
          `${pairRule} applied as option multiplier (×1.35 on ${affected
            .filter((a) => a.has)
            .map((a) => a.letter.toUpperCase())
            .join("/")}, ×0.80 on others).`
        );
      }
    }

    for (let o = 0; o < 4; o += 1) {
      const letter = IET_OPTION_LETTERS[o];
      for (const h of optionHitDetailsMap.get(letter) ?? []) {
        if (h.rule_id === "IET-20" || h.rule_id === "IET-26") {
          rawWeights[o] *= 0.35;
          calculationNotes.push(`Option (${letter.toUpperCase()}) · ${h.rule_id} multiplier (×0.35).`);
        }
      }
    }
  }

  const weightSum = rawWeights.reduce((acc, w) => acc + (Number.isFinite(w) && w > 0 ? w : 0), 0);
  const normProbs =
    weightSum > 0
      ? rawWeights.map((w) => Math.max(0, w) / weightSum)
      : [0.25, 0.25, 0.25, 0.25];
  const pcts = roundProbabilitiesTo100(normProbs);

  // 3. Rank & tie-break
  const ranked = IET_OPTION_LETTERS.map((letter, idx) => ({
    letter,
    p: normProbs[idx],
    pct: pcts[idx],
  })).sort((a, b) => b.p - a.p || IET_OPTION_LETTERS.indexOf(a.letter) - IET_OPTION_LETTERS.indexOf(b.letter));

  const topP = ranked[0].p;
  const tiedCandidates = ranked.filter((r) => Math.abs(r.p - topP) < 1e-9);
  const tied = tiedCandidates.length > 1;

  let recommended_answer: IetOptionLetter = ranked[0].letter;
  if (tied) {
    // Tie-break: option consistent with the strongest-weight hit, else first by letter.
    const allDetails = [
      ...statementAnalyses.flatMap((s) => s.hits.map((h) => ({ target: String(s.index), hit: h }))),
      ...IET_OPTION_LETTERS.flatMap((l) =>
        (optionHitDetailsMap.get(l) ?? []).map((h) => ({ target: l, hit: h }))
      ),
    ].sort((a, b) => b.hit.weight - a.hit.weight);

    if (allDetails.length > 0 && questionType === "code") {
      const strongest = allDetails[0];
      const stmtNum = Number.parseInt(strongest.target, 10);
      if (Number.isFinite(stmtNum)) {
        const wantTrue = strongest.hit.direction === "TRUE";
        const match = tiedCandidates.find((c) => {
          const pred = parseCodeOptionPredicate(options[IET_OPTION_LETTERS.indexOf(c.letter)], statements.length);
          if (!pred) return false;
          // Check if any satisfying mask has statement stmtNum === wantTrue
          for (let m = 0; m < 1 << statements.length; m += 1) {
            if (pred(m) && Boolean(m & (1 << (stmtNum - 1))) === wantTrue) return true;
          }
          return false;
        });
        if (match) recommended_answer = match.letter;
      }
    }
  }

  const topPct = ranked[0].pct;
  const secondPct = ranked[1].pct;
  const margin = topPct - secondPct;
  const too_close_to_call = margin < 5;

  const confidence: IetConfidence =
    topPct >= 55 && margin >= 20
      ? "high"
      : topPct >= 40 && margin >= 10
        ? "medium"
        : "low";

  const optionResults: IetOptionProbability[] = IET_OPTION_LETTERS.map((letter, idx) => {
    const rank = ranked.findIndex((r) => r.letter === letter) + 1;
    const is_recommended = letter === recommended_answer;
    const is_low_prob = pcts[idx] <= 15;
    const reason = buildOptionReason(
      questionType,
      options[idx],
      statementAnalyses,
      optionHitDetailsMap.get(letter) ?? [],
      is_low_prob,
      is_recommended
    );
    return {
      option: letter,
      p: normProbs[idx],
      pct: pcts[idx],
      rank,
      is_recommended,
      is_low_prob,
      reason,
    };
  });

  const conclusion = buildConclusion(
    statementAnalyses,
    optionResults,
    recommended_answer,
    tied,
    confidence
  );

  const principleSet = new Set<string>();
  for (const s of statementAnalyses) {
    for (const h of s.hits) principleSet.add(`${h.rule_id}: ${h.rule_name}`);
  }
  for (const l of IET_OPTION_LETTERS) {
    for (const h of optionHitDetailsMap.get(l) ?? []) {
      principleSet.add(`${h.rule_id}: ${h.rule_name}`);
    }
  }

  const per_option: IetPerOption[] = optionResults.map((o) => ({
    option: o.option,
    status: o.is_low_prob ? "eliminated" : "kept",
    reason: o.reason,
    rule_id: null,
  }));

  return {
    version: 2,
    question_type: questionType,
    subject_area,
    polity_economy_warning: subject_area === "polity_economy",
    statements: statementAnalyses,
    options: optionResults,
    recommended_answer,
    tied,
    too_close_to_call,
    confidence,
    conclusion,
    calculation_notes: calculationNotes,
    disclaimer: IET_PROBABILITY_DISCLAIMER,
    principle_used: Array.from(principleSet),
    framing_note: conclusion,
    per_option,
  };
}
