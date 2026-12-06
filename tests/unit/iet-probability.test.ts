import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  computeIetProbabilities,
  IET_RULE_WEIGHTS,
  type IetRuleHit,
} from "../../lib/iet/probability";
import { validateAndFilterHits } from "../../lib/iet/llm";
import { normalizeEliminationResult } from "../../lib/iet/format";

const rulesPath = join(process.cwd(), "lib", "iet", "rules.json");
const rules = JSON.parse(readFileSync(rulesPath, "utf8")) as Array<Record<string, unknown>>;

test("rules.json: contains 32 PDF-synced rules with required metadata and no retired IET-4/IET-21", () => {
  assert.equal(rules.length, 32);
  const ids = rules.map((r) => r.id);
  assert.ok(!ids.includes("IET-4"));
  assert.ok(!ids.includes("IET-21"));
  assert.ok(ids.includes("IET-30a"));
  assert.ok(ids.includes("IET-30b"));
  assert.ok(ids.includes("IET-31a"));
  assert.ok(ids.includes("IET-31b"));
  assert.ok(ids.includes("IET-N1"));

  for (const rule of rules) {
    assert.equal(typeof rule.id, "string");
    assert.equal(typeof rule.name, "string");
    assert.equal(typeof rule.direction, "string");
    assert.equal(typeof rule.strength, "string");
    assert.equal(typeof rule.pdf_reasoning, "string");
    assert.equal(typeof rule.example, "string");
    assert.ok(rule.level === "statement" || rule.level === "option");
    assert.equal(typeof rule.domain_warning, "boolean");
  }
});

test("probability.ts: deterministic, sums to 100, clamps [0.08, 0.92], single hit cap [0.25, 0.75]", () => {
  const input = {
    questionType: "code" as const,
    subject_area: "other" as const,
    statements: [
      "1. Always applies to all citizens.",
      "2. May sometimes help in sustainable growth.",
    ],
    options: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"] as [string, string, string, string],
    hits: [
      { target: "1", rule_id: "IET-3", quoted_span: "Always", why: "Extreme word always." },
      { target: "2", rule_id: "IET-1", quoted_span: "sometimes", why: "Soft word sometimes." },
    ] satisfies IetRuleHit[],
  };

  const r1 = computeIetProbabilities(input);
  const r2 = computeIetProbabilities(input);
  assert.deepEqual(r1, r2);

  const sum = r1.options.reduce((acc, opt) => acc + opt.pct, 0);
  assert.equal(sum, 100);
  assert.ok(r1.statements[0].p_true >= 0.25 && r1.statements[0].p_true <= 0.75);
  assert.ok(r1.statements[1].p_true >= 0.25 && r1.statements[1].p_true <= 0.75);
  assert.ok(IET_RULE_WEIGHTS["IET-3"] <= 0.75);
});

test("probability.ts: conflicting hits shrink toward 0.5 and duplicate rule hit counts once", () => {
  const dup = computeIetProbabilities({
    questionType: "code",
    subject_area: "other",
    statements: ["1. Always and completely true."],
    options: ["1 only", "None", "Both", "Neither"],
    hits: [
      { target: "1", rule_id: "IET-3", quoted_span: "Always", why: "Extreme always." },
      { target: "1", rule_id: "IET-3", quoted_span: "completely", why: "Extreme completely." },
    ],
  });
  const single = computeIetProbabilities({
    questionType: "code",
    subject_area: "other",
    statements: ["1. Always and completely true."],
    options: ["1 only", "None", "Both", "Neither"],
    hits: [{ target: "1", rule_id: "IET-3", quoted_span: "Always", why: "Extreme always." }],
  });
  assert.equal(dup.statements[0].p_true, single.statements[0].p_true);

  const conflict = computeIetProbabilities({
    questionType: "code",
    subject_area: "other",
    statements: ["1. Can always happen."],
    options: ["1 only", "None", "Both", "Neither"],
    hits: [
      { target: "1", rule_id: "IET-3", quoted_span: "always", why: "Extreme always." },
      { target: "1", rule_id: "IET-1", quoted_span: "Can", why: "Soft word can." },
    ],
  });
  assert.equal(conflict.statements[0].conflicting_signals, true);
  assert.ok(Math.abs(conflict.statements[0].p_true - 0.5) < 0.15);
});

test("probability.ts: polity_economy dampening shrinks toward 0.5 and sets warning", () => {
  const other = computeIetProbabilities({
    questionType: "code",
    subject_area: "other",
    statements: ["1. Always true."],
    options: ["1 only", "None", "Both", "Neither"],
    hits: [{ target: "1", rule_id: "IET-3", quoted_span: "Always", why: "Extreme word." }],
  });
  const polity = computeIetProbabilities({
    questionType: "code",
    subject_area: "polity_economy",
    statements: ["1. Always true."],
    options: ["1 only", "None", "Both", "Neither"],
    hits: [{ target: "1", rule_id: "IET-3", quoted_span: "Always", why: "Extreme word." }],
  });
  assert.equal(polity.polity_economy_warning, true);
  assert.ok(
    Math.abs(polity.statements[0].p_true - 0.5) < Math.abs(other.statements[0].p_true - 0.5)
  );
});

test("hit validation: drops unknown rule_id and non-substring quoted_span", () => {
  const questionText = "1. It is a legally binding framework.\n(a) 1 only (b) 2 only (c) Both (d) Neither";
  const { validHits, droppedUnknownRule, droppedMissingSpan } = validateAndFilterHits(
    [
      { target: "1", rule_id: "IET-3", quoted_span: "legally binding", why: "Absolute claim." },
      { target: "1", rule_id: "IET-999", quoted_span: "legally binding", why: "Unknown rule." },
      { target: "1", rule_id: "IET-3", quoted_span: "hallucinated span", why: "Not in text." },
    ],
    questionText
  );
  assert.equal(validHits.length, 1);
  assert.equal(droppedUnknownRule, 1);
  assert.equal(droppedMissingSpan, 1);
});

test("AI Impact Summit mock: A and D <= 15%, B and C above A and D, sums to 100, low confidence", () => {
  const res = computeIetProbabilities({
    questionType: "code",
    subject_area: "other",
    statements: [
      "1. Sutras: People, Planning, Progress.",
      "2. It is a legally binding framework.",
      "3. It has seven Chakras.",
    ],
    options: ["1 and 2 only", "1 and 3 only", "3 only", "1, 2 and 3"],
    hits: [
      { target: "2", rule_id: "IET-3", quoted_span: "legally binding", why: "Absolute unqualified claim." },
      { target: "3", rule_id: "IET-6", quoted_span: "seven", why: "Specific number may be altered." },
    ],
  });
  const byOpt = Object.fromEntries(res.options.map((o) => [o.option, o]));
  assert.equal(res.options.reduce((s, o) => s + o.pct, 0), 100);
  assert.ok(byOpt.a.pct <= 15);
  assert.ok(byOpt.d.pct <= 15);
  assert.ok(byOpt.b.pct > byOpt.a.pct && byOpt.b.pct > byOpt.d.pct);
  assert.ok(byOpt.c.pct > byOpt.a.pct && byOpt.c.pct > byOpt.d.pct);
  assert.equal(res.confidence, "low");
  assert.ok(res.recommended_answer);
  assert.equal(byOpt.a.is_low_prob, true);
  assert.equal(byOpt.d.is_low_prob, true);
  assert.equal(byOpt.b.is_low_prob, false);
  assert.equal(byOpt.c.is_low_prob, false);
});

test("legacy stored result normalizes cleanly with probabilities", () => {
  const legacy = {
    principle_used: ["IET-4: Specific Data / Numbers"],
    framing_note: "Legacy framing.",
    per_option: [
      { option: "a", status: "eliminated", reason: "Data trap.", rule_id: "IET-4" },
      { option: "b", status: "kept", reason: "No rule.", rule_id: null },
      { option: "c", status: "eliminated", reason: "Extreme.", rule_id: "IET-3" },
      { option: "d", status: "eliminated", reason: "Extreme.", rule_id: "IET-3" },
    ],
    surviving_options: ["b"],
    recommended_answer: "b",
    confidence: "medium",
  };
  const normalized = normalizeEliminationResult(legacy);
  assert.ok(normalized);
  assert.equal(normalized.recommended_answer, "b");
  assert.equal(normalized.options.reduce((s, o) => s + o.pct, 0), 100);
});

test("PDF worked examples (10 fixtures): report deterministic top-pick agreement", () => {
  const fixtures: Array<{
    name: string;
    pdfAnswer: "a" | "b" | "c" | "d";
    input: Parameters<typeof computeIetProbabilities>[0];
  }> = [
    {
      name: "1. GST extreme words (IET-3)",
      pdfAnswer: "b",
      input: {
        questionType: "code",
        subject_area: "polity_economy",
        statements: [
          "1. GST has completely eliminated all cascading taxes.",
          "2. GST is a destination-based consumption tax.",
        ],
        options: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
        hits: [{ target: "1", rule_id: "IET-3", quoted_span: "completely", why: "Extreme word completely." }],
      },
    },
    {
      name: "2. Soil organic matter soft/general (IET-1, IET-8)",
      pdfAnswer: "c",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. Organic matter can improve soil water retention.",
          "2. It is generally associated with better microbial activity.",
        ],
        options: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
        hits: [
          { target: "1", rule_id: "IET-1", quoted_span: "can", why: "Soft modal can." },
          { target: "2", rule_id: "IET-8", quoted_span: "associated with", why: "General correlation." },
        ],
      },
    },
    {
      name: "3. H-CNG S&T possibility modals (IET-18)",
      pdfAnswer: "c",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. H-CNG can reduce carbon monoxide emissions.",
          "2. It may be used in existing CNG buses.",
        ],
        options: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
        hits: [
          { target: "1", rule_id: "IET-18", quoted_span: "can", why: "S&T possibility modal." },
          { target: "2", rule_id: "IET-18", quoted_span: "may", why: "S&T possibility modal." },
        ],
      },
    },
    {
      name: "4. Maternity Benefit 'must' (IET-11)",
      pdfAnswer: "b",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. Every establishment must provide creche regardless of size.",
          "2. Women employees are entitled to paid maternity leave.",
        ],
        options: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
        hits: [{ target: "1", rule_id: "IET-11", quoted_span: "must", why: "Rigid compulsion must." }],
      },
    },
    {
      name: "5. Desert National Park 'no' (IET-19)",
      pdfAnswer: "c",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. It is spread over two districts.",
          "2. There is no human habitation inside the Park.",
          "3. It is one of the natural habitats of Great Indian Bustard.",
        ],
        options: ["1 and 2 only", "2 only", "1 and 3 only", "1, 2 and 3"],
        hits: [{ target: "2", rule_id: "IET-19", quoted_span: "no human habitation", why: "Single statement with NO." }],
      },
    },
    {
      name: "6. Bank Rate opposite choices (IET-13)",
      pdfAnswer: "b",
      input: {
        questionType: "standard",
        subject_area: "polity_economy",
        statements: [],
        options: [
          "RBI increases money supply always.",
          "RBI tightens credit by raising cost of borrowing.",
          "RBI loosens credit by lowering cost of borrowing.",
          "Government fixes fiscal deficit.",
        ],
        hits: [
          { target: "a", rule_id: "IET-3", quoted_span: "always", why: "Extreme word always." },
          { target: "b", rule_id: "IET-13", quoted_span: "tightens credit", why: "Opposite pair." },
          { target: "c", rule_id: "IET-13", quoted_span: "loosens credit", why: "Opposite pair." },
        ],
      },
    },
    {
      name: "7. Astrosat data/numbers (IET-6)",
      pdfAnswer: "a",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. Astrosat is India's first dedicated multi-wavelength space observatory.",
          "2. Astrosat weighs 2000 kg and is placed in a 1000 km orbit.",
        ],
        options: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
        hits: [{ target: "2", rule_id: "IET-6", quoted_span: "2000 kg", why: "Specific numerical data." }],
      },
    },
    {
      name: "8. Earth Hour common statement (IET-28 + IET-30b)",
      pdfAnswer: "c",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. It is an initiative of UNEP and UNESCO.",
          "2. It is a global movement to switch off lights for one hour.",
          "3. It raises awareness about climate change.",
        ],
        options: ["1 and 2 only", "1 and 3 only", "2 and 3 only", "1, 2 and 3"],
        hits: [{ target: "1", rule_id: "IET-30b", quoted_span: "initiative of UNEP", why: "Org attribution trap." }],
      },
    },
    {
      name: "9. Teesta river 'steadily' + 'only' (IET-3, IET-12)",
      pdfAnswer: "b",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. Source of Teesta is only in Sikkim.",
          "2. River Rangeet originates in Sikkim and is a tributary of Teesta.",
          "3. Teesta flows steadily into Bay of Bengal directly.",
        ],
        options: ["1 and 3 only", "2 only", "2 and 3 only", "1, 2 and 3"],
        hits: [
          { target: "1", rule_id: "IET-3", quoted_span: "only", why: "Extreme word only." },
          { target: "3", rule_id: "IET-12", quoted_span: "steadily", why: "Steadily trend claim." },
        ],
      },
    },
    {
      name: "10. Pollution sources all correct (IET-31a)",
      pdfAnswer: "d",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. Copper smelting plants release sulphur oxides.",
          "2. Coal-fired power plants release nitrogen oxides.",
          "3. Furnace oil burning releases particulate matter.",
        ],
        options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
        hits: [
          { target: "1", rule_id: "IET-31a", quoted_span: "release", why: "Pollution gas release." },
          { target: "2", rule_id: "IET-31a", quoted_span: "release", why: "Pollution gas release." },
          { target: "3", rule_id: "IET-31a", quoted_span: "releases", why: "Pollution gas release." },
        ],
      },
    },
  ];

  let matches = 0;
  for (const f of fixtures) {
    const res = computeIetProbabilities(f.input);
    const matched = res.recommended_answer === f.pdfAnswer;
    if (matched) matches += 1;
    console.log(
      `[PDF-FIXTURE] ${f.name}: picked=${res.recommended_answer.toUpperCase()} pdf=${f.pdfAnswer.toUpperCase()} match=${matched} (${res.options.map((o) => `${o.option}:${o.pct}%`).join(" ")})`
    );
    assert.equal(res.options.reduce((s, o) => s + o.pct, 0), 100);
  }
  console.log(`[PDF-FIXTURE-SUMMARY] agreement=${matches}/${fixtures.length}`);
  assert.ok(matches >= 7, `Expected at least 7/10 agreement, got ${matches}/10`);
});
