/**
 * L2 Deterministic Rule Detector (no LLM).
 *
 * Scans each statement (for code/assertion questions) or each option (for
 * standard 4-option questions) for word/phrase-based IET rules and returns
 * hits with exact substrings from the input text.
 *
 * Word-based rules owned by the detector:
 *  - IET-1:  some, sometimes, generally, complex, sustainable, under privilege, trade-off
 *  - IET-3:  extreme words (always, drastically, all the time, all, completely,
 *            fully, enormously, none, totally absent, any, most, eliminate/elimination)
 *            and "only" EXCEPT "only some" / "some ... only"
 *  - IET-6:  digits, percentages, units, years, "more than N"
 *  - IET-11: must, should be, cannot be
 *  - IET-12: steadily increased/decreased (or increasing/decreasing)
 *  - IET-15: does not, never
 *  - IET-18: can, may, could, might, would
 *  - IET-19: no, there is no, there are no, not any
 *  - IET-24: "but not", "and not"
 *  - IET-30a: contemporary of, in the reign of, during the same period, patron of
 *  - IET-N1: cannot, unsuccessfully (negative) vs successfully (positive)
 */
import type { IetQuestionType } from "./parser";

export const DETECTOR_OWNED_RULE_IDS: readonly string[] = [
  "IET-1",
  "IET-3",
  "IET-6",
  "IET-11",
  "IET-12",
  "IET-15",
  "IET-18",
  "IET-19",
  "IET-24",
  "IET-30a",
  "IET-N1",
];

export const SEMANTIC_RULE_IDS: readonly string[] = [
  "IET-2",
  "IET-5",
  "IET-7",
  "IET-8",
  "IET-9",
  "IET-10",
  "IET-13",
  "IET-14",
  "IET-16",
  "IET-17",
  "IET-20",
  "IET-22",
  "IET-23",
  "IET-25",
  "IET-26",
  "IET-27",
  "IET-28",
  "IET-29",
  "IET-30b",
  "IET-31a",
  "IET-31b",
];

export interface DetectedRuleHit {
  target: string;
  rule_id: string;
  quoted_span: string;
  why: string;
  source: "detector";
}

interface PatternSpec {
  rule_id: string;
  regex: RegExp;
  why: string;
  guard?: (text: string, match: RegExpExecArray) => boolean;
}

const IET3_EXTREME_PATTERNS: PatternSpec[] = [
  {
    rule_id: "IET-3",
    regex: /\b(all the time|totally absent|legally binding|always|drastically|completely|fully|enormously|none|elimination|eliminate|all|any|most)\b/i,
    why: "Extreme or absolute phrasing detected.",
  },
  {
    rule_id: "IET-3",
    regex: /\bonly\b/i,
    why: "Restrictive word 'only' detected.",
    guard: (text, match) => {
      const lower = text.toLowerCase();
      // Exception: "only some"
      const after = lower.slice(match.index);
      if (/^only\s+some\b/.test(after)) return false;
      // Exception: "some ... only" within the same statement/option
      const before = lower.slice(0, match.index);
      if (/\bsome\b/.test(before)) return false;
      return true;
    },
  },
];

const DETECTOR_PATTERNS: PatternSpec[] = [
  ...IET3_EXTREME_PATTERNS,
  {
    rule_id: "IET-1",
    regex: /\b(sometimes|generally|complex|sustainable|under privilege|trade-off|some)\b/i,
    why: "Soft or qualified phrasing detected.",
  },
  {
    rule_id: "IET-11",
    regex: /\b(cannot be|should be|must)\b/i,
    why: "Compulsion modal ('must'/'should be'/'cannot be') detected.",
  },
  {
    rule_id: "IET-12",
    regex: /\bsteadily\s+(?:increased|decreased|increasing|decreasing)\b/i,
    why: "Monotonic 'steadily increased/decreased' trend claim.",
  },
  {
    rule_id: "IET-15",
    regex: /\b(does not|never)\b/i,
    why: "Blanket negative ('does not'/'never') detected.",
  },
  {
    rule_id: "IET-18",
    regex: /\b(could|might|would|may|can)\b/i,
    why: "Possibility modal ('can'/'may'/'could'/'might'/'would') detected.",
  },
  {
    rule_id: "IET-19",
    regex: /\b(there\s+(?:is|are)\s+no|not\s+any|no)\b/i,
    why: "Denial statement with 'no' detected.",
  },
  {
    rule_id: "IET-24",
    regex: /\b(but\s+not|and\s+not)\b/i,
    why: "Exclusionary 'this but/and not that' phrasing.",
  },
  {
    rule_id: "IET-30a",
    regex: /\b(contemporary of|in the reign of|during the same period|patron of)\b/i,
    why: "Historical timeline comparison trap.",
  },
  {
    rule_id: "IET-6",
    regex: /\bmore than\s+\d+(?:\.\d+)?\b|\b\d+(?:\.\d+)?\s*(?:%|percent|kg|km|million|billion|crore|lakh|mw|gw|years?)\b|\b(?:1[0-9]{3}|20[0-2][0-9])\b|\b\d+(?:\.\d+)?\b/i,
    why: "Specific numeric data/unit/year detected.",
    guard: (text, match) => {
      // Ignore leading statement index like "1. " or "2. "
      if (match.index === 0 && /^\d+\.\s+/.test(text)) return false;
      return true;
    },
  },
  {
    rule_id: "IET-N1",
    regex: /\b(unsuccessfully|cannot)\b/i,
    why: "Negative connotation ('cannot'/'unsuccessfully') detected.",
  },
  {
    rule_id: "IET-N1",
    regex: /\bsuccessfully\b/i,
    why: "Positive connotation ('successfully') detected.",
  },
];

function scanSegment(target: string, text: string): DetectedRuleHit[] {
  const hits: DetectedRuleHit[] = [];
  const seenRule = new Set<string>();

  for (const spec of DETECTOR_PATTERNS) {
    if (seenRule.has(spec.rule_id)) continue;
    const flags = spec.regex.flags.includes("g") ? spec.regex.flags : `${spec.regex.flags}g`;
    const re = new RegExp(spec.regex.source, flags);
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      if (spec.guard && !spec.guard(text, match)) {
        continue;
      }
      const span = match[0];
      if (!span) continue;
      seenRule.add(spec.rule_id);
      hits.push({
        target,
        rule_id: spec.rule_id,
        quoted_span: span,
        why: spec.why,
        source: "detector",
      });
      break;
    }
  }

  return hits;
}

export function detectDeterministicHits(params: {
  questionType: IetQuestionType;
  statements: string[];
  options: [string, string, string, string];
}): DetectedRuleHit[] {
  const { questionType, statements, options } = params;
  const hits: DetectedRuleHit[] = [];

  if ((questionType === "code" || questionType === "assertion") && statements.length > 0) {
    statements.forEach((stmt, idx) => {
      hits.push(...scanSegment(String(idx + 1), stmt));
    });
    return hits;
  }

  const letters = ["a", "b", "c", "d"] as const;
  options.forEach((opt, idx) => {
    hits.push(...scanSegment(letters[idx], opt));
  });
  return hits;
}
