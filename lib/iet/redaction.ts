/**
 * Server-side redaction & evidence-score projection for IET API responses.
 *
 * Hides internal rule IDs (IET-n), PDF page numbers/filenames, signal-word lists,
 * per-rule weights, and rules.json metadata from all client-facing responses.
 */
import {
  IET_OPTION_LETTERS,
  normalizeEliminationResult,
  type IetEliminationResult,
  type IetOptionLetter,
  type IetOptionProbability,
  type IetStatementAnalysis,
} from "./format";

/**
 * Regex that must NEVER match any client-facing API JSON/text or rendered UI text.
 */
export const IET_REDACTION_REGEX = /IET[-\s]?\d|IET-N1|\.pdf|page\s*\d|rules\.json/i;
const IET_REDACTION_GLOBAL_REGEX = /IET[-\s]?\d+[a-z]?|IET-N1|[^\s"']*\.pdf\b|page\s*\d+(?:\s*[-–]\s*\d+)?|rules\.json/gi;

/**
 * Polity & Economy shrinkage factor α used in lib/iet/probability.ts:232
 * (`p = 0.5 + 0.6 * (p - 0.5)`, i.e. 1 - α = 0.60 => α = 0.40).
 */
export const POLITY_ECONOMY_SHRINKAGE_ALPHA = 0.4;

/**
 * Generic marketing-style display names for all 32 rules in lib/iet/rules.json.
 */
export const IET_RULE_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  "IET-1": "Qualified-Language Signal",
  "IET-2": "Term-Swap Detection",
  "IET-3": "Extreme-Language Screening",
  "IET-5": "Unfamiliar-Distractor Check",
  "IET-6": "Numeric & Unit Scrutiny",
  "IET-7": "Near-True Substitution Check",
  "IET-8": "Broad-Correlation Signal",
  "IET-9": "Scope-Breadth Comparison",
  "IET-10": "Examiner-Psychology Signal",
  "IET-11": "Absolutes & Qualifiers Check",
  "IET-12": "Monotonic-Trend Screening",
  "IET-13": "Opposite-Pair Detection",
  "IET-14": "Look-Alike Pair Analysis",
  "IET-15": "Rigid-Negation Screening",
  "IET-16": "Artificial-Complexity Check",
  "IET-17": "Multi-Application Signal",
  "IET-18": "Possibility-Modal Signal",
  "IET-19": "Single-Negation Screening",
  "IET-20": "Partial-Flaw Elimination",
  "IET-22": "Obscure-Fact Caution",
  "IET-23": "Over-Generous Claim Check",
  "IET-24": "Contrast-Clause Screening",
  "IET-25": "Constitutional-Precision Check",
  "IET-26": "Mutual-Exclusion Screening",
  "IET-27": "Over-Elaborate Statement Check",
  "IET-28": "Common-Statement Intersection",
  "IET-29": "Context-Consistency Check",
  "IET-30a": "Historical-Timeline Check",
  "IET-30b": "Body-Attribution Check",
  "IET-31a": "Multi-Source Emission Signal",
  "IET-31b": "Cause-Effect Polarity Check",
  "IET-N1": "Connotation-Polarity Signal",
};

export const PUBLIC_IET_DISCLAIMER =
  "Heuristic guidance based on elimination signals, not a guarantee.";

export function getRuleDisplayName(ruleId: string | null | undefined): string {
  if (!ruleId) return "Elimination Signal";
  const key = ruleId.trim();
  return IET_RULE_DISPLAY_NAMES[key] ?? "Elimination Signal";
}

/**
 * Rewrite any rule IDs, PDF references, or page numbers out of reasoning text.
 */
export function sanitizeIetText(text: string): string {
  if (!text) return "";
  let out = text;

  // Replace known rule IDs like "IET-3", "IET-30b", "IET-N1" with their display name
  out = out.replace(/\b(IET-(?:N1|\d+[a-z]?))\b/gi, (match) => {
    const upper = match.toUpperCase().replace(/([A-Z])$/, (c) => c.toLowerCase());
    const exact =
      IET_RULE_DISPLAY_NAMES[match] ??
      IET_RULE_DISPLAY_NAMES[upper] ??
      IET_RULE_DISPLAY_NAMES[match.toUpperCase()];
    return exact ?? "Elimination Signal";
  });

  // Replace PDF / page / rules.json references
  out = out
    .replace(/\bthe\s+IET\s+PDF\b/gi, "elimination heuristics")
    .replace(/\bPDF\s+warning\b/gi, "subject-area heuristic")
    .replace(/\bPDF\b/gi, "reference")
    .replace(/[^\s"']*\.pdf\b/gi, "[redacted]")
    .replace(/page\s*\d+(?:\s*[-–]\s*\d+)?/gi, "[redacted]")
    .replace(/rules\.json/gi, "[redacted]");

  // Final pass against the strict redaction regex
  if (IET_REDACTION_REGEX.test(out)) {
    out = out.replace(IET_REDACTION_GLOBAL_REGEX, "[redacted]");
  }

  return out.replace(/\s{2,}/g, " ").trim();
}

/**
 * Compute centered per-option log-evidence scores S'_o and pre-shrinkage S_o
 * from normalized probabilities P(o) so that:
 *   P(o) = exp(S'_o) / sum_j exp(S'_j)
 *   S'_o = (1 - alpha) * S_o
 */
export function computeOptionEvidenceScores(
  options: readonly Pick<IetOptionProbability, "option" | "p" | "pct">[],
  polityEconomyWarning: boolean
): Array<{ option: IetOptionLetter; s: number; sPrime: number }> {
  const safeProbs = options.map((o) => {
    const val = Number.isFinite(o.p) && o.p > 0 ? o.p : Math.max(0.001, o.pct / 100);
    return Math.max(1e-6, val);
  });
  const logs = safeProbs.map((p) => Math.log(p));
  const meanLog = logs.reduce((acc, v) => acc + v, 0) / logs.length;
  const factor = polityEconomyWarning ? 1 - POLITY_ECONOMY_SHRINKAGE_ALPHA : 1;

  return options.map((o, idx) => {
    const sPrime = Number((logs[idx] - meanLog).toFixed(4));
    const s = Number((sPrime / factor).toFixed(4));
    return {
      option: o.option,
      s,
      sPrime,
    };
  });
}

export interface RedactedStatementHit {
  display_name: string;
  direction: string;
  quoted_span: string;
  why: string;
}

export interface RedactedStatementAnalysis {
  index: number;
  text: string;
  p_true: number;
  pct_true: number;
  label: IetStatementAnalysis["label"];
  conflicting_signals: boolean;
  unstable?: boolean;
  hits: RedactedStatementHit[];
}

export interface RedactedOptionProbability {
  option: IetOptionLetter;
  p: number;
  pct: number;
  rank: number;
  is_recommended: boolean;
  is_low_prob: boolean;
  reason: string;
  evidence_s: number;
  evidence_s_prime: number;
}

export interface RedactedIetResult {
  version: 2;
  is_legacy?: boolean;
  question_type: IetEliminationResult["question_type"];
  subject_area: IetEliminationResult["subject_area"];
  polity_economy_warning: boolean;
  statements: RedactedStatementAnalysis[];
  options: RedactedOptionProbability[];
  recommended_answer: IetOptionLetter;
  tied: boolean;
  too_close_to_call?: boolean;
  confidence: IetEliminationResult["confidence"];
  conclusion: string;
  disclaimer: string;
}

function redactUnknownRecursive(value: unknown): unknown {
  if (typeof value === "string") {
    return sanitizeIetText(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactUnknownRecursive(item));
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === "rule_id" || k === "weight" || k === "pdf_reasoning" || k === "signal_words") {
        continue;
      }
      out[k] = redactUnknownRecursive(v);
    }
    return out;
  }
  return value;
}

/**
 * Redact an IET result before sending it in any API response.
 * Guarantees 0 matches against IET_REDACTION_REGEX.
 */
export function redactIetResult(raw: unknown): RedactedIetResult | null {
  const normalized = normalizeEliminationResult(raw);
  if (!normalized) return null;

  const scores = computeOptionEvidenceScores(
    normalized.options,
    normalized.polity_economy_warning
  );
  const scoreMap = new Map(scores.map((s) => [s.option, s]));

  const statements: RedactedStatementAnalysis[] = normalized.statements.map((stmt) => ({
    index: stmt.index,
    text: sanitizeIetText(stmt.text),
    p_true: stmt.p_true,
    pct_true: stmt.pct_true,
    label: stmt.label,
    conflicting_signals: stmt.conflicting_signals,
    ...(stmt.unstable ? { unstable: true } : {}),
    hits: stmt.hits.map((h) => ({
      display_name: sanitizeIetText(getRuleDisplayName(h.rule_id)),
      direction: h.direction,
      quoted_span: sanitizeIetText(h.quoted_span),
      why: sanitizeIetText(h.why),
    })),
  }));

  const options: RedactedOptionProbability[] = IET_OPTION_LETTERS.map((letter) => {
    const opt = normalized.options.find((o) => o.option === letter)!;
    const sc = scoreMap.get(letter) ?? { s: 0, sPrime: 0 };
    return {
      option: opt.option,
      p: opt.p,
      pct: opt.pct,
      rank: opt.rank,
      is_recommended: opt.is_recommended,
      is_low_prob: opt.is_low_prob,
      reason: sanitizeIetText(opt.reason),
      evidence_s: sc.s,
      evidence_s_prime: sc.sPrime,
    };
  });

  const redacted: RedactedIetResult = {
    version: 2,
    ...(normalized.is_legacy ? { is_legacy: true } : {}),
    question_type: normalized.question_type,
    subject_area: normalized.subject_area,
    polity_economy_warning: normalized.polity_economy_warning,
    statements,
    options,
    recommended_answer: normalized.recommended_answer,
    tied: normalized.tied,
    too_close_to_call: normalized.too_close_to_call,
    confidence: normalized.confidence,
    conclusion: sanitizeIetText(normalized.conclusion),
    disclaimer: PUBLIC_IET_DISCLAIMER,
  };

  return redactUnknownRecursive(redacted) as RedactedIetResult;
}

export interface GuestVisibleOption {
  option: IetOptionLetter;
  text: string;
  pct: number;
  verdict: "likely_option" | "neutral" | "low_prob";
  reason: string;
  badges: string[];
}

export interface GuestPartialResult {
  visible_options: GuestVisibleOption[];
  locked_count: number;
  disclaimer: string;
}

const DISPLAY_NAME_VALUES = Object.values(IET_RULE_DISPLAY_NAMES);

/**
 * Build the strict guest partial-result payload:
 * - Only the top-2 options in descending % order (ties broken deterministically by p desc, then letter).
 * - NO locked options, NO S/S' scores, NO statements, NO recommended_answer, NO confidence, NO conclusion.
 */
export function buildGuestPartialResult(
  raw: unknown,
  optionTexts: readonly string[] = []
): GuestPartialResult | null {
  const normalized = normalizeEliminationResult(raw);
  let rawOptions: Array<{
    option: IetOptionLetter;
    p: number;
    pct: number;
    is_low_prob: boolean;
    reason: string;
  }> = [];

  if (normalized) {
    rawOptions = normalized.options;
  } else if (raw && typeof raw === "object" && Array.isArray((raw as Record<string, unknown>).options)) {
    // Edge case: partial/fewer-than-4 options input
    const list = (raw as { options: Array<Record<string, unknown>> }).options;
    rawOptions = list
      .filter((o) => typeof o?.option === "string" && IET_OPTION_LETTERS.includes(o.option.toLowerCase() as IetOptionLetter))
      .map((o) => {
        const opt = (o.option as string).toLowerCase() as IetOptionLetter;
        const pct = typeof o.pct === "number" && Number.isFinite(o.pct) ? Math.round(o.pct) : 25;
        const p = typeof o.p === "number" && Number.isFinite(o.p) ? o.p : pct / 100;
        return {
          option: opt,
          p,
          pct,
          is_low_prob: typeof o.is_low_prob === "boolean" ? o.is_low_prob : pct <= 15,
          reason: typeof o.reason === "string" ? o.reason : "",
        };
      });
  }

  if (rawOptions.length === 0) return null;

  const sorted = [...rawOptions].sort(
    (a, b) =>
      b.pct - a.pct ||
      b.p - a.p ||
      IET_OPTION_LETTERS.indexOf(a.option) - IET_OPTION_LETTERS.indexOf(b.option)
  );

  const visible = sorted.slice(0, 2).map((opt) => {
    const idx = IET_OPTION_LETTERS.indexOf(opt.option);
    const reason = sanitizeIetText(opt.reason);
    const badges = DISPLAY_NAME_VALUES.filter((name) => reason.includes(name));
    const verdict: GuestVisibleOption["verdict"] = opt.is_low_prob
      ? "low_prob"
      : opt.pct >= 30
        ? "likely_option"
        : "neutral";

    return {
      option: opt.option,
      text: sanitizeIetText(optionTexts[idx] ?? ""),
      pct: opt.pct,
      verdict,
      reason,
      badges,
    };
  });

  const payload: GuestPartialResult = {
    visible_options: visible,
    locked_count: Math.max(0, rawOptions.length - visible.length),
    disclaimer: PUBLIC_IET_DISCLAIMER,
  };

  return redactUnknownRecursive(payload) as GuestPartialResult;
}
