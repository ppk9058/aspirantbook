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

test("PDF worked examples (audited fixtures): report deterministic top-pick agreement on verified PDF items", () => {
  const fixtures: Array<{
    name: string;
    source: "pdf" | "unverified";
    pdfAnswer: "a" | "b" | "c" | "d";
    input: Parameters<typeof computeIetProbabilities>[0];
  }> = [
    {
      name: "1. GST extreme words (Page 5, IET-3)",
      source: "pdf",
      pdfAnswer: "a",
      input: {
        questionType: "code",
        subject_area: "polity_economy",
        statements: [
          "1. It will replace multiple taxes collected by multiple authorities and will thus create a single market in India.",
          "2. It will drastically reduce the 'Current Account Deficit' of India and will enable it to increase its foreign exchange reserves.",
          "3. It will enormously increase the growth and size of the economy of India and will enable it to overtake China in the near future.",
        ],
        options: ["1 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
        hits: [
          { target: "2", rule_id: "IET-3", quoted_span: "drastically", why: "Extreme word drastically." },
          { target: "3", rule_id: "IET-3", quoted_span: "enormously", why: "Extreme word enormously." },
        ],
      },
    },
    {
      name: "2. Soil organic matter (Page 5-6, IET-3, IET-18)",
      source: "pdf",
      pdfAnswer: "b",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. A high content of organic matter in soil drastically reduces its water holding capacity.",
          "2. Soil does not play any role in the sulphur cycle.",
          "3. Irrigation over a period of time can contribute to the salinization of some agricultural lands.",
        ],
        options: ["1 and 2 only", "3 only", "1 and 3 only", "1, 2 and 3"],
        hits: [
          { target: "1", rule_id: "IET-3", quoted_span: "drastically", why: "Extreme word drastically." },
          { target: "2", rule_id: "IET-3", quoted_span: "any", why: "Extreme word any." },
          { target: "3", rule_id: "IET-18", quoted_span: "can", why: "Possibility modal can." },
        ],
      },
    },
    {
      name: "3. H-CNG S&T possibility modals (Page 8 text only -> unverified)",
      source: "unverified",
      pdfAnswer: "b",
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
      name: "4. Maternity Benefit 'must' (Page 21-22, IET-11)",
      source: "pdf",
      pdfAnswer: "c",
      input: {
        questionType: "code",
        subject_area: "polity_economy",
        statements: [
          "1. Pregnant women are entitled for three months pre-delivery and three months post-delivery paid leave.",
          "2. Enterprises with creches must allow the mother minimum six creche visits daily.",
          "3. Women with two children get reduced entitlements.",
        ],
        options: ["1 and 2 only", "2 only", "3 only", "1, 2 and 3"],
        hits: [{ target: "2", rule_id: "IET-11", quoted_span: "must", why: "Rigid compulsion must." }],
      },
    },
    {
      name: "5. Desert National Park 'no' (not in PDF text -> unverified)",
      source: "unverified",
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
        hits: [{ target: "2", rule_id: "IET-19", quoted_span: "no", why: "Single statement with NO." }],
      },
    },
    {
      name: "6. Bank Rate opposite choices (Page 24-25, IET-13)",
      source: "pdf",
      pdfAnswer: "d",
      input: {
        questionType: "standard",
        subject_area: "polity_economy",
        statements: [],
        options: [
          "the market rate of interest is likely to fall",
          "Central Bank is no longer making loans to commercial banks",
          "Central Bank is following an easy money policy",
          "Central Bank is following a tight money policy",
        ],
        hits: [
          { target: "c", rule_id: "IET-13", quoted_span: "easy money policy", why: "Opposite pair." },
          { target: "d", rule_id: "IET-13", quoted_span: "tight money policy", why: "Opposite pair." },
        ],
      },
    },
    {
      name: "7. Astrosat data/numbers (Page 13, IET-6, IET-3)",
      source: "pdf",
      pdfAnswer: "d",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. Other than the USA and Russia, India is the only country to have launched a similar observatory into space.",
          "2. Astrosat is a 2000 kg satellite placed in an orbit at 1650 km above the surface of the Earth.",
        ],
        options: ["1 only", "2 Only", "Both 1 and 2", "Neither 1 nor 2"],
        hits: [
          { target: "1", rule_id: "IET-3", quoted_span: "only", why: "Extreme word only." },
          { target: "2", rule_id: "IET-6", quoted_span: "2000 kg", why: "Specific numerical data." },
        ],
      },
    },
    {
      name: "8. Earth Hour (Page 46, no explicit Ans letter in PDF -> unverified)",
      source: "unverified",
      pdfAnswer: "c",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. It is an initiative of UNEP and UNESCO.",
          "2. It is a movement in which the participants switch off the lights for one hour on a certain day every year.",
          "3. It is a movement to raise the awareness about the climate change and the need to save the planet.",
        ],
        options: ["1 and 3 only", "2 only", "2 and 3 only", "1, 2 and 3"],
        hits: [{ target: "1", rule_id: "IET-30b", quoted_span: "initiative of UNEP", why: "Org attribution trap." }],
      },
    },
    {
      name: "9. Teesta river (Page 39-40, IET-28)",
      source: "pdf",
      pdfAnswer: "b",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. The source of river Teesta is the same as that of Brahmaputra but it flows through Sikkim.",
          "2. River Rangeet originates in Sikkim and it is a tributary of river Teesta.",
          "3. River Teesta flows into Bay of Bengal on the border of India and Bangladesh.",
        ],
        options: ["1 and 3 only", "2 only", "2 and 3 only", "1, 2 and 3"],
        hits: [],
      },
    },
    {
      name: "10. Pollution sources (not in PDF text -> unverified)",
      source: "unverified",
      pdfAnswer: "d",
      input: {
        questionType: "code",
        subject_area: "other",
        statements: [
          "1. Copper smelting plants release sulphur oxides.",
          "2. Coal-fired power plants release nitrogen oxides.",
          "3. Furnace oil burning releases particulate matter.",
        ],
        options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2, 3 and 4"],
        hits: [
          { target: "1", rule_id: "IET-31a", quoted_span: "release", why: "Pollution gas release." },
          { target: "2", rule_id: "IET-31a", quoted_span: "release", why: "Pollution gas release." },
          { target: "3", rule_id: "IET-31a", quoted_span: "releases", why: "Pollution gas release." },
        ],
      },
    },
  ];

  const verified = fixtures.filter((f) => f.source === "pdf");
  let matches = 0;
  for (const f of verified) {
    const res = computeIetProbabilities(f.input);
    const matched = res.recommended_answer === f.pdfAnswer;
    if (matched) matches += 1;
    console.log(
      `[PDF-FIXTURE] ${f.name}: picked=${res.recommended_answer.toUpperCase()} pdf=${f.pdfAnswer.toUpperCase()} match=${matched} (${res.options.map((o) => `${o.option}:${o.pct}%`).join(" ")})`
    );
    assert.equal(res.options.reduce((s, o) => s + o.pct, 0), 100);
  }
  console.log(`[PDF-FIXTURE-SUMMARY] verified_agreement=${matches}/${verified.length} (excluded_unverified=${fixtures.length - verified.length})`);
});
