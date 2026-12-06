/**
 * Result shape, post-processing and hard length caps for IET.
 *
 * The LLM is asked for a compact, rule-cited result. Because a model can still
 * return verbose strings (or a stale/legacy shape), everything goes through
 * `enforceResultLimits` + `applyResultInvariants` before it is stored or shown:
 *  - every reason is capped at 25 words,
 *  - the framing note is capped at 2 sentences,
 *  - total reasoning is capped at 150 words,
 *  - a recommendation only exists when exactly one option survives,
 *  - "high" confidence is downgraded when two or more options survive.
 */

export type IetOptionLetter = "a" | "b" | "c" | "d";
export type IetOptionStatus = "kept" | "eliminated";
export type IetConfidence = "high" | "medium" | "low";

export const IET_OPTION_LETTERS: readonly IetOptionLetter[] = ["a", "b", "c", "d"];

export const MAX_REASON_WORDS = 25;
export const MAX_FRAMING_SENTENCES = 2;
export const MAX_TOTAL_REASONING_WORDS = 150;
export const MAX_PRINCIPLES = 5;
export const MAX_PRINCIPLE_WORDS = 15;

export interface IetPerOption {
  option: IetOptionLetter;
  status: IetOptionStatus;
  /** Max 25 words once post-processed. */
  reason: string;
  /** IET rule id that supports this verdict, or null when kept by default. */
  rule_id: string | null;
}

export interface IetEliminationResult {
  /** IET rule ids/names actually used. */
  principle_used: string[];
  /** Max 2 sentences. */
  framing_note: string;
  per_option: IetPerOption[];
  surviving_options: IetOptionLetter[];
  recommended_answer: IetOptionLetter | null;
  confidence: IetConfidence;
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

function totalReasoningWords(result: IetEliminationResult): number {
  const principleWords = result.principle_used.reduce(
    (sum, principle) => sum + countWords(principle),
    0
  );
  const reasonWords = result.per_option.reduce(
    (sum, option) => sum + countWords(option.reason),
    0
  );
  return countWords(result.framing_note) + principleWords + reasonWords;
}

/** Deterministically trim an over-long result down to the hard caps. */
export function enforceResultLimits(result: IetEliminationResult): IetEliminationResult {
  const principle_used = result.principle_used
    .map((principle) => truncateWords(principle, MAX_PRINCIPLE_WORDS))
    .filter((principle) => principle.length > 0)
    .slice(0, MAX_PRINCIPLES);

  let framing_note = truncateSentences(result.framing_note, MAX_FRAMING_SENTENCES);

  const per_option = result.per_option.map((option) => {
    const reason =
      truncateWords(option.reason, MAX_REASON_WORDS) ||
      (option.status === "eliminated" ? "Named IET rule supports elimination." : "No elimination rule applies.");
    return { ...option, reason };
  });

  let limited: IetEliminationResult = {
    ...result,
    principle_used,
    framing_note,
    per_option,
  };

  // Trim the longest reason one word at a time until the total is under cap.
  let guard = 0;
  while (totalReasoningWords(limited) > MAX_TOTAL_REASONING_WORDS && guard < 500) {
    guard += 1;
    let longestIndex = -1;
    let longestWords = 0;
    limited.per_option.forEach((option, index) => {
      const words = countWords(option.reason);
      if (words > longestWords) {
        longestWords = words;
        longestIndex = index;
      }
    });

    if (longestIndex !== -1 && longestWords > 4) {
      const next = [...limited.per_option];
      next[longestIndex] = {
        ...next[longestIndex],
        reason: truncateWords(next[longestIndex].reason, longestWords - 1),
      };
      limited = { ...limited, per_option: next };
      continue;
    }

    if (countWords(limited.framing_note) > 8) {
      framing_note = truncateWords(limited.framing_note, countWords(limited.framing_note) - 1);
      limited = { ...limited, framing_note };
      continue;
    }

    if (limited.principle_used.length > 0) {
      limited = { ...limited, principle_used: limited.principle_used.slice(0, -1) };
      continue;
    }

    if (longestIndex !== -1 && longestWords > 1) {
      const next = [...limited.per_option];
      next[longestIndex] = {
        ...next[longestIndex],
        reason: truncateWords(next[longestIndex].reason, longestWords - 1) || "n/a",
      };
      limited = { ...limited, per_option: next };
      continue;
    }

    break;
  }

  return limited;
}

/**
 * Recompute survival/recommendation/confidence so the result can never claim a
 * recommendation while two or more options survive.
 */
export function applyResultInvariants(result: IetEliminationResult): IetEliminationResult {
  const byLetter = new Map<IetOptionLetter, IetPerOption>();
  for (const option of result.per_option) {
    byLetter.set(option.option, option);
  }

  const per_option = IET_OPTION_LETTERS.map((letter) => byLetter.get(letter)).filter(
    (option): option is IetPerOption => Boolean(option)
  );

  const surviving_options = per_option
    .filter((option) => option.status === "kept")
    .map((option) => option.option);

  let recommended_answer = result.recommended_answer;
  let confidence = result.confidence;

  if (surviving_options.length === 1) {
    // Exactly one survivor: keep the model's recommendation only if it is that
    // survivor. Never promote a different option or a recommendation that
    // pointed at an eliminated option.
    if (!recommended_answer || !surviving_options.includes(recommended_answer)) {
      recommended_answer = null;
    }
  } else {
    recommended_answer = null;
    if (confidence === "high") confidence = "medium";
    if (surviving_options.length === 0) confidence = "low";
  }

  return {
    ...result,
    per_option,
    surviving_options,
    recommended_answer,
    confidence,
  };
}

/** Full post-process pipeline used after JSON validation. */
export function postProcessResult(result: IetEliminationResult): IetEliminationResult {
  return applyResultInvariants(enforceResultLimits(result));
}

interface LegacyAnalysisItem {
  option?: unknown;
  eliminated?: unknown;
  explanation?: unknown;
}

/**
 * Accept both the new compact shape and the legacy `analysis` shape that may
 * still exist in previously stored runs. Returns null for unusable payloads.
 */
export function normalizeEliminationResult(raw: unknown): IetEliminationResult | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;

  if (Array.isArray(data.per_option)) {
    const per_option: IetPerOption[] = [];
    for (const item of data.per_option) {
      if (!item || typeof item !== "object") continue;
      const entry = item as Record<string, unknown>;
      const option = typeof entry.option === "string" ? entry.option.toLowerCase() : "";
      if (!IET_OPTION_LETTERS.includes(option as IetOptionLetter)) continue;
      const status = entry.status === "eliminated" ? "eliminated" : "kept";
      per_option.push({
        option: option as IetOptionLetter,
        status,
        reason: typeof entry.reason === "string" ? entry.reason : "",
        rule_id:
          typeof entry.rule_id === "string" && entry.rule_id.trim()
            ? entry.rule_id.trim()
            : null,
      });
    }
    if (per_option.length !== 4) return null;
    return postProcessResult({
      principle_used: Array.isArray(data.principle_used)
        ? data.principle_used.filter((item): item is string => typeof item === "string")
        : [],
      framing_note: typeof data.framing_note === "string" ? data.framing_note : "",
      per_option,
      surviving_options: [],
      recommended_answer:
        typeof data.recommended_answer === "string" &&
        IET_OPTION_LETTERS.includes(data.recommended_answer.toLowerCase() as IetOptionLetter)
          ? (data.recommended_answer.toLowerCase() as IetOptionLetter)
          : null,
      confidence:
        data.confidence === "high" || data.confidence === "medium" || data.confidence === "low"
          ? data.confidence
          : "low",
    });
  }

  if (Array.isArray(data.analysis)) {
    const per_option: IetPerOption[] = [];
    for (const item of data.analysis as LegacyAnalysisItem[]) {
      const option = typeof item?.option === "string" ? item.option.toLowerCase() : "";
      if (!IET_OPTION_LETTERS.includes(option as IetOptionLetter)) continue;
      per_option.push({
        option: option as IetOptionLetter,
        status: item.eliminated === true ? "eliminated" : "kept",
        reason: typeof item.explanation === "string" ? item.explanation : "",
        rule_id: null,
      });
    }
    if (per_option.length !== 4) return null;
    return postProcessResult({
      principle_used: [],
      framing_note:
        typeof data.overall_explanation === "string" ? data.overall_explanation : "",
      per_option,
      surviving_options: [],
      recommended_answer:
        typeof data.recommended_answer === "string" &&
        IET_OPTION_LETTERS.includes(data.recommended_answer.toLowerCase() as IetOptionLetter)
          ? (data.recommended_answer.toLowerCase() as IetOptionLetter)
          : null,
      confidence:
        data.confidence === "high" || data.confidence === "medium" || data.confidence === "low"
          ? data.confidence
          : "low",
    });
  }

  return null;
}

/** "These options remain; IET cannot separate them" helper for the UI. */
export function survivingOptionsLabel(surviving: IetOptionLetter[]): string {
  return surviving.map((letter) => letter.toUpperCase()).join(", ");
}
