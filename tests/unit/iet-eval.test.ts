import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  computeCalibrationBuckets,
  evaluateFixture,
  summarizeEvalResults,
  type IetPdfEvalFixture,
  type IetSemanticMockEntry,
} from "../../lib/iet/eval-helpers";

test("eval harness: all 30 PDF fixtures parse and evaluate cleanly in both modes", () => {
  const root = process.cwd();
  const fixtures = JSON.parse(
    readFileSync(join(root, "tests", "fixtures", "iet-pdf-fixtures.json"), "utf8")
  ) as IetPdfEvalFixture[];
  const mocks = JSON.parse(
    readFileSync(join(root, "tests", "fixtures", "iet-semantic-mocks.json"), "utf8")
  ) as IetSemanticMockEntry[];
  const mocksById = new Map(mocks.map((m) => [m.id, m]));

  assert.ok(fixtures.length >= 25);
  for (const f of fixtures) {
    assert.ok(typeof f.page === "number" && f.page >= 1);
    const rowA = evaluateFixture(f);
    assert.ok(["a", "b", "c", "d"].includes(rowA.recommended));
    const rowB = evaluateFixture(f, mocksById.get(f.id));
    assert.ok(["a", "b", "c", "d"].includes(rowB.recommended));
  }
});

test("eval harness: calibration buckets and summary counts are accurate", () => {
  const rows = [
    { id: "1", page: 1, pdf_answer: "a" as const, recommended: "a" as const, top_pct: 62, confidence: "high" as const, hit: true, tied: false, too_close: false, outcome: "HIT" as const, rules_fired: ["IET-3"] },
    { id: "2", page: 2, pdf_answer: "b" as const, recommended: "c" as const, top_pct: 25, confidence: "low" as const, hit: false, tied: true, too_close: true, outcome: "TIE" as const, rules_fired: [] },
    { id: "3", page: 3, pdf_answer: "c" as const, recommended: "c" as const, top_pct: 45, confidence: "medium" as const, hit: true, tied: false, too_close: false, outcome: "HIT" as const, rules_fired: ["IET-11"] },
  ];

  const summary = summarizeEvalResults(rows);
  assert.equal(summary.total, 3);
  assert.equal(summary.hits, 2);
  assert.equal(summary.non_low_total, 2);
  assert.equal(summary.non_low_hits, 2);
  assert.equal(summary.too_close_count, 1);
  assert.equal(summary.tie_count, 1);

  const buckets = computeCalibrationBuckets(rows);
  assert.equal(buckets.find((b) => b.label === "0-30%")?.n, 1);
  assert.equal(buckets.find((b) => b.label === "40-50%")?.hits, 1);
  assert.equal(buckets.find((b) => b.label === "60%+")?.hit_rate, 1);
});
