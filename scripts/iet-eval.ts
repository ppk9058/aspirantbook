/**
 * IET PDF Evaluation Harness (`npm run iet:eval`).
 *
 * Runs WITHOUT any LLM call in two modes:
 *  (a) detector-only (L1 parser + L2 deterministic detector + L5 probability engine)
 *  (b) detector + MOCK semantic hits (tests/fixtures/iet-semantic-mocks.json)
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  evaluateFixture,
  summarizeEvalResults,
  type IetPdfEvalFixture,
  type IetSemanticMockEntry,
} from "../lib/iet/eval-helpers";

function pad(value: string, width: number): string {
  return value.length >= width ? value.slice(0, width) : value + " ".repeat(width - value.length);
}

function runMode(
  title: string,
  fixtures: readonly IetPdfEvalFixture[],
  mocksById: Map<string, IetSemanticMockEntry> | null
) {
  console.log(`\n================================================================================`);
  console.log(title);
  console.log(`================================================================================`);
  console.log(
    `${pad("id", 28)} | ${pad("pdf", 3)} | ${pad("rec", 3)} | ${pad("top-%", 5)} | ${pad("conf", 6)} | ${pad("outcome", 9)} | rules`
  );
  console.log("-".repeat(92));

  const rows = fixtures.map((f) =>
    evaluateFixture(f, mocksById ? mocksById.get(f.id) : undefined)
  );

  for (const r of rows) {
    console.log(
      `${pad(r.id, 28)} | ${pad(r.pdf_answer.toUpperCase(), 3)} | ${pad(r.recommended.toUpperCase(), 3)} | ${pad(`${r.top_pct}%`, 5)} | ${pad(r.confidence, 6)} | ${pad(r.outcome, 9)} | ${r.rules_fired.join(",") || "-"}`
    );
  }

  const summary = summarizeEvalResults(rows);
  console.log("\nSummary:");
  console.log(
    `  top-1 accuracy: ${summary.hits}/${summary.total} (${(summary.accuracy * 100).toFixed(1)}%)`
  );
  console.log(
    `  confidence != low accuracy: ${summary.non_low_hits}/${summary.non_low_total} (${(summary.non_low_accuracy * 100).toFixed(1)}%)`
  );
  console.log(`  Too close to call (<5pt margin): ${summary.too_close_count}`);
  console.log(`  Ties: ${summary.tie_count}`);

  console.log("\nCalibration buckets:");
  for (const b of summary.buckets) {
    const rate = b.n > 0 ? `${(b.hit_rate * 100).toFixed(1)}%` : "n/a";
    console.log(`  ${pad(b.label, 8)} n=${pad(String(b.n), 3)} hits=${pad(String(b.hits), 3)} hit-rate=${rate}`);
  }
}

function main() {
  const root = process.cwd();
  const fixtures = JSON.parse(
    readFileSync(join(root, "tests", "fixtures", "iet-pdf-fixtures.json"), "utf8")
  ) as IetPdfEvalFixture[];

  const mocks = JSON.parse(
    readFileSync(join(root, "tests", "fixtures", "iet-semantic-mocks.json"), "utf8")
  ) as IetSemanticMockEntry[];
  const mocksById = new Map(mocks.map((m) => [m.id, m]));

  runMode("MODE (A): DETECTOR-ONLY (L1 parser + L2 detector + L5 probability engine)", fixtures, null);
  runMode("MODE (B): DETECTOR + MOCK SEMANTIC HITS (derived from PDF reasoning)", fixtures, mocksById);
}

main();
