import test from "node:test";
import assert from "node:assert/strict";
import { detectDeterministicHits } from "../../lib/iet/detector";
import {
  aggregateVotedHits,
  mergeAndDedupeHits,
  runIetElimination,
  seededPermutation,
  resetIetProviderCooldowns,
} from "../../lib/iet/llm";
import { computeIetProbabilities } from "../../lib/iet/probability";
import { selectFewShotExamples, MAX_FEW_SHOT_EXAMPLES } from "../../lib/iet/prompt";

test("L2 detector: detects all word-based rules and respects 'only some' / 'some ... only' exceptions", () => {
  const cases: Array<{ stmt: string; expectedRule: string; shouldMatch: boolean }> = [
    { stmt: "1. This generally helps sustainable growth.", expectedRule: "IET-1", shouldMatch: true },
    { stmt: "1. It is always completely wrong.", expectedRule: "IET-3", shouldMatch: true },
    { stmt: "1. It applies only to citizens.", expectedRule: "IET-3", shouldMatch: true },
    { stmt: "1. Only some states participate.", expectedRule: "IET-3", shouldMatch: false },
    { stmt: "1. Some members only attend.", expectedRule: "IET-3", shouldMatch: false },
    { stmt: "1. Weighs 2000 kg in 2015.", expectedRule: "IET-6", shouldMatch: true },
    { stmt: "1. Every establishment must provide this.", expectedRule: "IET-11", shouldMatch: true },
    { stmt: "1. Exports steadily increased over 5 years.", expectedRule: "IET-12", shouldMatch: true },
    { stmt: "1. It does not occur in India.", expectedRule: "IET-15", shouldMatch: true },
    { stmt: "1. It may reduce emissions.", expectedRule: "IET-18", shouldMatch: true },
    { stmt: "1. There is no human habitation.", expectedRule: "IET-19", shouldMatch: true },
    { stmt: "1. Applies to X but not Y.", expectedRule: "IET-24", shouldMatch: true },
    { stmt: "1. He was a contemporary of Akbar.", expectedRule: "IET-30a", shouldMatch: true },
    { stmt: "1. Mission successfully demonstrated.", expectedRule: "IET-N1", shouldMatch: true },
  ];

  for (const c of cases) {
    const hits = detectDeterministicHits({
      questionType: "code",
      statements: [c.stmt],
      options: ["1 only", "None", "Both", "Neither"],
    });
    const found = hits.find((h) => h.rule_id === c.expectedRule);
    assert.equal(Boolean(found), c.shouldMatch, `Failed for: ${c.stmt} (${c.expectedRule})`);
    if (found) {
      assert.equal(found.source, "detector");
      assert.ok(c.stmt.includes(found.quoted_span), `Span must be exact substring: ${found.quoted_span}`);
    }
  }
});

test("Hit merge/dedupe: detector takes precedence over LLM on same target+rule_id", () => {
  const merged = mergeAndDedupeHits(
    [{ target: "1", rule_id: "IET-3", quoted_span: "always", why: "Detector hit.", source: "detector" }],
    [
      { target: "1", rule_id: "IET-3", quoted_span: "always", why: "LLM duplicate.", source: "llm" },
      { target: "1", rule_id: "IET-30b", quoted_span: "UNEP", why: "Org trap.", source: "llm" },
    ]
  );
  assert.equal(merged.length, 2);
  assert.equal(merged[0].source, "detector");
  assert.equal(merged[1].source, "llm");
});

test("IET-13 option-level multiplier: Bank Rate question picks C or D, never A or B", () => {
  const res = computeIetProbabilities({
    questionType: "standard",
    subject_area: "polity_economy",
    statements: [],
    options: [
      "market rate likely to fall",
      "Central Bank no longer making loans",
      "easy money policy",
      "tight money policy",
    ],
    hits: [
      { target: "c", rule_id: "IET-13", quoted_span: "easy money policy", why: "Opposite pair.", source: "llm" },
      { target: "d", rule_id: "IET-13", quoted_span: "tight money policy", why: "Opposite pair.", source: "llm" },
    ],
  });
  console.log(
    `[BANK-RATE-IET13] picked=${res.recommended_answer.toUpperCase()} probs=${res.options.map((o) => `${o.option}:${o.pct}%`).join(" ")}`
  );
  assert.ok(res.recommended_answer === "c" || res.recommended_answer === "d");
  const byOpt = Object.fromEntries(res.options.map((o) => [o.option, o.pct]));
  assert.ok(byOpt.c > byOpt.a && byOpt.c > byOpt.b);
  assert.ok(byOpt.d > byOpt.a && byOpt.d > byOpt.b);
});

test("Few-shot pre-filter: caps at 6 examples and selects plausible rules", () => {
  const examples = selectFewShotExamples({
    question: "With reference to Parliament, Constitution, Ministry of Finance, pollution gas emissions, financial aid scheme:",
    options: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
    questionType: "code",
    statements: ["1. S1", "2. S2"],
  });
  assert.ok(examples.length > 0 && examples.length <= MAX_FEW_SHOT_EXAMPLES);
});

test("Voting: majority filter, unstable flag, 25% shrink, deterministic shuffle, and deadline fallback", async () => {
  assert.deepEqual(seededPermutation(4, 1), seededPermutation(4, 1));

  const agg = aggregateVotedHits([
    [
      { target: "1", rule_id: "IET-30b", quoted_span: "UNEP", why: "Org trap." },
      { target: "2", rule_id: "IET-8", quoted_span: "related", why: "Correlated." },
    ],
    [{ target: "1", rule_id: "IET-30b", quoted_span: "UNEP", why: "Org trap." }],
    [{ target: "1", rule_id: "IET-30b", quoted_span: "UNEP", why: "Org trap." }],
  ]);
  assert.equal(agg.consensusHits.length, 1);
  assert.equal(agg.consensusHits[0].rule_id, "IET-30b");
  assert.deepEqual(agg.unstableStatements, [2]);

  const stable = computeIetProbabilities({
    questionType: "code",
    subject_area: "other",
    statements: ["1. It is an initiative of UNEP."],
    options: ["1 only", "None", "Both", "Neither"],
    hits: [{ target: "1", rule_id: "IET-30b", quoted_span: "initiative of UNEP", why: "Org trap." }],
  });
  const unstable = computeIetProbabilities({
    questionType: "code",
    subject_area: "other",
    statements: ["1. It is an initiative of UNEP."],
    options: ["1 only", "None", "Both", "Neither"],
    hits: [{ target: "1", rule_id: "IET-30b", quoted_span: "initiative of UNEP", why: "Org trap." }],
    unstableStatements: [1],
  });
  assert.equal(unstable.statements[0].unstable, true);
  assert.ok(Math.abs(unstable.statements[0].p_true - 0.5) < Math.abs(stable.statements[0].p_true - 0.5));

  // Deadline fallback during IET_VOTE_RUNS=3
  const prevEnv = { ...process.env };
  const origFetch = globalThis.fetch;
  try {
    (process.env as Record<string, string | undefined>).NODE_ENV = "test";
    process.env.IET_LLM_MOCK = "0";
    process.env.IET_VOTE_RUNS = "3";
    process.env.GEMINI_API_KEY = "fake-key";
    resetIetProviderCooldowns();

    let nowMs = 1_000_000;
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      nowMs += 70_000; // Exceeds 60s chain deadline after run 1
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  question_type: "code",
                  subject_area: "other",
                  hits: [],
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as typeof fetch;

    const res = await runIetElimination(
      {
        question: "1. Always true.\n2. May be true.\n(a) 1 only (b) 2 only (c) Both (d) Neither",
        options: ["1 only", "2 only", "Both", "Neither"],
        questionType: "code",
        statements: ["1. Always true.", "2. May be true."],
      },
      { now: () => nowMs }
    );
    assert.equal(calls, 1);
    assert.ok(res.result.recommended_answer);
  } finally {
    globalThis.fetch = origFetch;
    process.env = prevEnv;
  }
});

test("Too close to call: set when top-2 margin < 5 points", () => {
  const res = computeIetProbabilities({
    questionType: "code",
    subject_area: "other",
    statements: ["1. S1.", "2. S2."],
    options: ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
    hits: [],
  });
  assert.equal(res.too_close_to_call, true);
});
