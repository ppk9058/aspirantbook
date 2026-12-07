/**
 * Result shape, legacy normalization, and hard length caps for IET.
 *
 * All probabilities, rankings, confidence labels, and conclusions are computed
 * deterministically in lib/iet/probability.ts. The LLM only supplies structured
 * rule hits (`why` <= 20 words, total <= 100 words).
 *
 * Legacy stored runs (old `per_option` / `analysis` formats without
 * probabilities) are normalized into the new shape so historical runs and
 * existing fixtures continue to render without crashing.
 */
import type { IetQuestionType } from "./parser";

export type IetOptionLetter = "a" | "b" | "c" | "d";
export type IetOptionStatus = "kept" | "eliminated";
export type IetConfidence = "high" | "medium" | "low";
export type IetSubjectArea = "polity_economy" | "other";
export type IetStatementVerdictLabel = "likely_false" | "uncertain" | "likely_true";

export const IET_OPTION_LETTERS: readonly IetOptionLetter[] = ["a", "b", "c", "d"];

export const MAX_HIT_WHY_WORDS = 20;
export const MAX_TOTAL_HIT_WHY_WORDS = 100;
export const MAX_REASON_WORDS = 25;
export const MAX_FRAMING_SENTENCES = 2;
export const MAX_TOTAL_REASONING_WORDS = 150;
export const MAX_PRINCIPLES = 5;
export const MAX_PRINCIPLE_WORDS = 15;

export const IET_PROBABILITY_DISCLAIMER =
  "Estimated from IET heuristics; the PDF itself reports 60-70% reliability; not a guaranteed answer.";

export interface IetPerOption {
  option: IetOptionLetter;
  status: IetOptionStatus;
  reason: string;
  rule_id: string | null;
}

export interface IetStatementHitDetail {
  rule_id: string;
  rule_name: string;
  display_name?: string;
  direction: string;
  quoted_span: string;
  pdf_reasoning: string;
  why: string;
  weight: number;
  source?: "detector" | "llm";
}

export interface IetStatementAnalysis {
  index: number;
  text: string;
  p_true: number;
  pct_true: number;
  label: IetStatementVerdictLabel;
  conflicting_signals: boolean;
  unstable?: boolean;
  hits: IetStatementHitDetail[];
}

export interface IetOptionProbability {
  option: IetOptionLetter;
  p: number;
  pct: number;
  rank: number;
  is_recommended: boolean;
  is_low_prob: boolean;
  reason: string;
  evidence_s?: number;
  evidence_s_prime?: number;
}

export interface IetEliminationResult {
  version?: 2;
  is_legacy?: boolean;
  question_type: IetQuestionType;
  subject_area: IetSubjectArea;
  polity_economy_warning: boolean;
  statements: IetStatementAnalysis[];
  options: IetOptionProbability[];
  recommended_answer: IetOptionLetter;
  tied: boolean;
  too_close_to_call?: boolean;
  confidence: IetConfidence;
  conclusion: string;
  calculation_notes: string[];
  disclaimer: string;
  // Backward-compatible summary fields
  principle_used: string[];
  framing_note: string;
  per_option: IetPerOption[];
}

export function countWords(value: string | null | undefined): number {
  if (!value) return 0;
  return value.trim().split(/\s+/).filter(Boolean).length;
}

export function truncateWords(value: string, maxWords: number): string {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(" ");
  return words.slice(0, Math.max(0, maxWords)).join(" ");
}

export function truncateSentences(value: string, maxSentences: number): string {
  const sentences = value
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  if (sentences.length <= maxSentences) return sentences.join(" ");
  return sentences.slice(0, Math.max(0, maxSentences)).join(" ");
}

/**
 * Largest-remainder rounding so 4 option probabilities sum to exactly 100.
 */
export function roundProbabilitiesTo100(probs: readonly number[]): number[] {
  const safe = probs.map((p) => (Number.isFinite(p) && p > 0 ? p : 0));
  const sum = safe.reduce((acc, v) => acc + v, 0);
  if (sum <= 0) {
    return [25, 25, 25, 25];
  }
  const scaled = safe.map((p) => (p / sum) * 100);
  const floors = scaled.map((v) => Math.floor(v));
  let remainder = 100 - floors.reduce((acc, v) => acc + v, 0);
  const order = scaled
    .map((v, idx) => ({ idx, frac: v - floors[idx] }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx);

  for (let i = 0; i < remainder; i += 1) {
    floors[order[i % order.length].idx] += 1;
  }
  return floors;
}

/**
 * Normalize either a v2 probability result or a legacy stored result (`per_option`
 * or `analysis`) into a valid `IetEliminationResult`. Returns null for unusable
 * payloads.
 */
export function normalizeEliminationResult(raw: unknown): IetEliminationResult | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;

  // V2 probability shape
  if (Array.isArray(data.options) && data.options.length === 4 && typeof data.recommended_answer === "string") {
    const rec = data.recommended_answer.toLowerCase() as IetOptionLetter;
    if (!IET_OPTION_LETTERS.includes(rec)) return null;

    const rawOptions = data.options as Array<Record<string, unknown>>;
    const byLetter = new Map<IetOptionLetter, IetOptionProbability>();
    for (const item of rawOptions) {
      const opt = typeof item?.option === "string" ? (item.option.toLowerCase() as IetOptionLetter) : null;
      if (!opt || !IET_OPTION_LETTERS.includes(opt)) continue;
      const p = typeof item.p === "number" && Number.isFinite(item.p) ? item.p : 0.25;
      const pct = typeof item.pct === "number" && Number.isFinite(item.pct) ? Math.round(item.pct) : Math.round(p * 100);
      byLetter.set(opt, {
        option: opt,
        p,
        pct,
        rank: typeof item.rank === "number" ? item.rank : 1,
        is_recommended: opt === rec,
        is_low_prob: pct <= 15,
        reason: typeof item.reason === "string" ? truncateWords(item.reason, MAX_REASON_WORDS) : "",
        ...(typeof item.evidence_s === "number" && Number.isFinite(item.evidence_s)
          ? { evidence_s: item.evidence_s }
          : {}),
        ...(typeof item.evidence_s_prime === "number" && Number.isFinite(item.evidence_s_prime)
          ? { evidence_s_prime: item.evidence_s_prime }
          : {}),
      });
    }
    if (byLetter.size !== 4) return null;

    const options = IET_OPTION_LETTERS.map((l) => byLetter.get(l)!);
    const statements: IetStatementAnalysis[] = Array.isArray(data.statements)
      ? (data.statements as Array<Record<string, unknown>>).map((s, idx) => ({
          index: typeof s.index === "number" ? s.index : idx + 1,
          text: typeof s.text === "string" ? s.text : "",
          p_true: typeof s.p_true === "number" ? s.p_true : 0.5,
          pct_true: typeof s.pct_true === "number" ? s.pct_true : 50,
          label:
            s.label === "likely_false" || s.label === "likely_true" || s.label === "uncertain"
              ? s.label
              : "uncertain",
          conflicting_signals: Boolean(s.conflicting_signals),
          unstable: Boolean(s.unstable),
          hits: Array.isArray(s.hits)
            ? (s.hits as Array<Record<string, unknown>>).map((h) => ({
                rule_id: typeof h.rule_id === "string" ? h.rule_id : "IET",
                rule_name:
                  typeof h.display_name === "string"
                    ? h.display_name
                    : typeof h.rule_name === "string"
                      ? h.rule_name
                      : "Elimination Signal",
                ...(typeof h.display_name === "string" ? { display_name: h.display_name } : {}),
                direction: typeof h.direction === "string" ? h.direction : "FALSE",
                quoted_span: typeof h.quoted_span === "string" ? h.quoted_span : "",
                pdf_reasoning: typeof h.pdf_reasoning === "string" ? h.pdf_reasoning : "",
                why: typeof h.why === "string" ? truncateWords(h.why, MAX_HIT_WHY_WORDS) : "",
                weight: typeof h.weight === "number" ? h.weight : 0.5,
              }))
            : [],
        }))
      : [];

    const per_option: IetPerOption[] = options.map((o) => ({
      option: o.option,
      status: o.is_low_prob ? "eliminated" : "kept",
      reason: o.reason,
      rule_id: null,
    }));

    const sortedOpts = [...options].sort((a, b) => a.rank - b.rank || b.pct - a.pct);
    const margin = (sortedOpts[0]?.pct ?? 0) - (sortedOpts[1]?.pct ?? 0);

    return {
      version: 2,
      is_legacy: Boolean(data.is_legacy),
      question_type:
        data.question_type === "code" || data.question_type === "assertion" || data.question_type === "standard"
          ? data.question_type
          : "standard",
      subject_area: data.subject_area === "polity_economy" ? "polity_economy" : "other",
      polity_economy_warning: Boolean(data.polity_economy_warning),
      statements,
      options,
      recommended_answer: rec,
      tied: Boolean(data.tied),
      too_close_to_call: typeof data.too_close_to_call === "boolean" ? data.too_close_to_call : margin < 5,
      confidence:
        data.confidence === "high" || data.confidence === "medium" || data.confidence === "low"
          ? data.confidence
          : "low",
      conclusion:
        typeof data.conclusion === "string" && data.conclusion.trim()
          ? truncateSentences(data.conclusion, 2)
          : `Best IET pick is Option (${rec.toUpperCase()}).`,
      calculation_notes: Array.isArray(data.calculation_notes)
        ? data.calculation_notes.filter((n): n is string => typeof n === "string")
        : [],
      disclaimer:
        typeof data.disclaimer === "string" && data.disclaimer.trim()
          ? data.disclaimer
          : IET_PROBABILITY_DISCLAIMER,
      principle_used: Array.isArray(data.principle_used)
        ? data.principle_used.filter((p): p is string => typeof p === "string")
        : [],
      framing_note: typeof data.framing_note === "string" ? data.framing_note : "",
      per_option,
    };
  }

  // Legacy shape (`per_option` or `analysis`)
  let per_option: IetPerOption[] = [];
  if (Array.isArray(data.per_option)) {
    const map = new Map<IetOptionLetter, IetPerOption>();
    for (const item of data.per_option as Array<Record<string, unknown>>) {
      const opt = typeof item?.option === "string" ? (item.option.toLowerCase() as IetOptionLetter) : null;
      if (!opt || !IET_OPTION_LETTERS.includes(opt)) continue;
      map.set(opt, {
        option: opt,
        status: item.status === "eliminated" ? "eliminated" : "kept",
        reason: typeof item.reason === "string" ? truncateWords(item.reason, MAX_REASON_WORDS) : "",
        rule_id: typeof item.rule_id === "string" && item.rule_id.trim() ? item.rule_id.trim() : null,
      });
    }
    if (map.size === 4) {
      per_option = IET_OPTION_LETTERS.map((l) => map.get(l)!);
    }
  } else if (Array.isArray(data.analysis)) {
    const map = new Map<IetOptionLetter, IetPerOption>();
    for (const item of data.analysis as Array<Record<string, unknown>>) {
      const opt = typeof item?.option === "string" ? (item.option.toLowerCase() as IetOptionLetter) : null;
      if (!opt || !IET_OPTION_LETTERS.includes(opt)) continue;
      map.set(opt, {
        option: opt,
        status: item.eliminated === true ? "eliminated" : "kept",
        reason: typeof item.explanation === "string" ? truncateWords(item.explanation, MAX_REASON_WORDS) : "",
        rule_id: null,
      });
    }
    if (map.size === 4) {
      per_option = IET_OPTION_LETTERS.map((l) => map.get(l)!);
    }
  }

  if (per_option.length !== 4) return null;

  const rawRec =
    typeof data.recommended_answer === "string" &&
    IET_OPTION_LETTERS.includes(data.recommended_answer.toLowerCase() as IetOptionLetter)
      ? (data.recommended_answer.toLowerCase() as IetOptionLetter)
      : null;

  // Synthesize deterministic fallback probabilities for legacy stored runs.
  const rawWeights = per_option.map((item) => {
    if (rawRec && item.option === rawRec) return 0.55;
    return item.status === "kept" ? 0.35 : 0.10;
  });
  const sumW = rawWeights.reduce((a, b) => a + b, 0) || 1;
  const normProbs = rawWeights.map((w) => w / sumW);
  const pcts = roundProbabilitiesTo100(normProbs);

  const sortedByP = IET_OPTION_LETTERS.map((l, idx) => ({ letter: l, p: normProbs[idx], pct: pcts[idx] })).sort(
    (a, b) => b.p - a.p || IET_OPTION_LETTERS.indexOf(a.letter) - IET_OPTION_LETTERS.indexOf(b.letter)
  );
  const recommended_answer = rawRec ?? sortedByP[0].letter;

  const options: IetOptionProbability[] = per_option.map((item, idx) => {
    const rank = sortedByP.findIndex((s) => s.letter === item.option) + 1;
    const ruleLabel = item.rule_id ? ` [${item.rule_id}]` : "";
    return {
      option: item.option,
      p: normProbs[idx],
      pct: pcts[idx],
      rank,
      is_recommended: item.option === recommended_answer,
      is_low_prob: pcts[idx] <= 15,
      reason: `${item.reason || (item.status === "eliminated" ? "Eliminated in legacy run." : "Kept in legacy run.")}${ruleLabel}`,
    };
  });

  const framing =
    typeof data.framing_note === "string"
      ? data.framing_note
      : typeof data.overall_explanation === "string"
        ? data.overall_explanation
        : "";

  const confidence: IetConfidence =
    data.confidence === "high" || data.confidence === "medium" || data.confidence === "low"
      ? data.confidence
      : "low";

  return {
    version: 2,
    is_legacy: true,
    question_type: "standard",
    subject_area: "other",
    polity_economy_warning: false,
    statements: [],
    options,
    recommended_answer,
    tied: false,
    confidence,
    conclusion:
      truncateSentences(framing, 2) ||
      `Legacy IET run: Option (${recommended_answer.toUpperCase()}) was the top pick.`,
    calculation_notes: [
      "Legacy run normalized from stored kept/eliminated statuses (pre-probability format).",
    ],
    disclaimer: IET_PROBABILITY_DISCLAIMER,
    principle_used: Array.isArray(data.principle_used)
      ? data.principle_used.filter((p): p is string => typeof p === "string")
      : [],
    framing_note: framing,
    per_option,
  };
}
