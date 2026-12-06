/**
 * Pure helper functions for the IET PDF evaluation harness.
 */
import { parseQuestionText } from "./parser";
import { detectDeterministicHits } from "./detector";
import { mergeAndDedupeHits, validateAndFilterHits } from "./llm";
import { computeIetProbabilities, type IetRuleHit } from "./probability";
import type { IetConfidence, IetOptionLetter, IetSubjectArea } from "./format";

export interface IetPdfEvalFixture {
  id: string;
  page: number;
  pdf_answer: IetOptionLetter;
  pdf_rules: string[];
  subject_area: IetSubjectArea;
  question: string;
  options: [string, string, string, string];
}

export interface IetSemanticMockEntry {
  id: string;
  source: "mock";
  hits: Array<{
    target: string;
    rule_id: string;
    quoted_span: string;
    why: string;
  }>;
}

export type EvalOutcomeTag = "HIT" | "MISS" | "TIE" | "TOO-CLOSE";

export interface EvalQuestionRow {
  id: string;
  page: number;
  pdf_answer: IetOptionLetter;
  recommended: IetOptionLetter;
  top_pct: number;
  confidence: IetConfidence;
  hit: boolean;
  tied: boolean;
  too_close: boolean;
  outcome: EvalOutcomeTag;
  rules_fired: string[];
}

export interface CalibrationBucket {
  label: string;
  min: number;
  max: number;
  n: number;
  hits: number;
  hit_rate: number;
}

export interface EvalSummary {
  total: number;
  hits: number;
  accuracy: number;
  non_low_total: number;
  non_low_hits: number;
  non_low_accuracy: number;
  too_close_count: number;
  tie_count: number;
  buckets: CalibrationBucket[];
}

export function evaluateFixture(
  fixture: IetPdfEvalFixture,
  semanticMock?: IetSemanticMockEntry
): EvalQuestionRow {
  const fullText = `${fixture.question}\n(a) ${fixture.options[0]}\n(b) ${fixture.options[1]}\n(c) ${fixture.options[2]}\n(d) ${fixture.options[3]}`;
  const parsed = parseQuestionText(fullText);

  const detectorHits = detectDeterministicHits({
    questionType: parsed.questionType ?? "standard",
    statements: parsed.statements ?? [],
    options: parsed.options,
  });

  const rawSemantic: IetRuleHit[] = (semanticMock?.hits ?? []).map((h) => ({
    ...h,
    source: "llm",
  }));
  const { validHits } = validateAndFilterHits(rawSemantic, fullText);
  const merged = mergeAndDedupeHits(detectorHits, validHits);

  const result = computeIetProbabilities({
    questionType: parsed.questionType ?? "standard",
    subject_area: fixture.subject_area,
    statements: parsed.statements ?? [],
    options: parsed.options,
    hits: merged,
  });

  const recOpt = result.options.find((o) => o.option === result.recommended_answer);
  const top_pct = recOpt?.pct ?? 0;
  const hit = result.recommended_answer === fixture.pdf_answer;
  const too_close = Boolean(result.too_close_to_call);
  const tied = Boolean(result.tied);

  let outcome: EvalOutcomeTag = hit ? "HIT" : "MISS";
  if (tied) outcome = "TIE";
  else if (too_close && !hit) outcome = "TOO-CLOSE";

  const rules_fired = Array.from(new Set(merged.map((h) => h.rule_id)));

  return {
    id: fixture.id,
    page: fixture.page,
    pdf_answer: fixture.pdf_answer,
    recommended: result.recommended_answer,
    top_pct,
    confidence: result.confidence,
    hit,
    tied,
    too_close,
    outcome,
    rules_fired,
  };
}

export function computeCalibrationBuckets(rows: readonly EvalQuestionRow[]): CalibrationBucket[] {
  const defs: Array<{ label: string; min: number; max: number }> = [
    { label: "0-30%", min: 0, max: 30 },
    { label: "30-40%", min: 30, max: 40 },
    { label: "40-50%", min: 40, max: 50 },
    { label: "50-60%", min: 50, max: 60 },
    { label: "60%+", min: 60, max: 101 },
  ];

  return defs.map((d) => {
    const inBucket = rows.filter((r) => r.top_pct >= d.min && r.top_pct < d.max);
    const hits = inBucket.filter((r) => r.hit).length;
    return {
      ...d,
      n: inBucket.length,
      hits,
      hit_rate: inBucket.length > 0 ? hits / inBucket.length : 0,
    };
  });
}

export function summarizeEvalResults(rows: readonly EvalQuestionRow[]): EvalSummary {
  const total = rows.length;
  const hits = rows.filter((r) => r.hit).length;
  const nonLow = rows.filter((r) => r.confidence !== "low");
  const nonLowHits = nonLow.filter((r) => r.hit).length;

  return {
    total,
    hits,
    accuracy: total > 0 ? hits / total : 0,
    non_low_total: nonLow.length,
    non_low_hits: nonLowHits,
    non_low_accuracy: nonLow.length > 0 ? nonLowHits / nonLow.length : 0,
    too_close_count: rows.filter((r) => r.too_close).length,
    tie_count: rows.filter((r) => r.tied).length,
    buckets: computeCalibrationBuckets(rows),
  };
}
