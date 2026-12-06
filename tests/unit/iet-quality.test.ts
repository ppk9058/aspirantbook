import test from "node:test";
import assert from "node:assert/strict";

import { parseQuestionText } from "../../lib/iet/parser";
import {
  countWords,
  MAX_HIT_WHY_WORDS,
  MAX_TOTAL_HIT_WHY_WORDS,
  normalizeEliminationResult,
} from "../../lib/iet/format";
import { runIetElimination, validateAndFilterHits } from "../../lib/iet/llm";

const PALI_INLINE = `With reference to the Pali canon, consider the following statements:
1. Emergence of urban life
2. Transition to a money economy
Which of the following is correct?
(A) 1 only (B) 2 only (C) Both 1 and 2 (D) Neither 1 nor 2`;

const AI_SUMMIT = `With reference to the AI Impact Summit, consider the following statements:
1. Sutras: People, Planning, Progress
2. It is a legally binding framework.
3. It has seven Chakras.
Which of the statements given above is/are correct?
(a) 1 and 2 only
(b) 1 and 3 only
(c) 3 only
(d) 1, 2 and 3`;

test("IET quality limits: hit why capped at 20 words and total why words <= 100", () => {
  const longWhy = Array.from({ length: 35 }, (_, i) => `word${i}`).join(" ");
  const text = "1. always A 2. always B 3. always C 4. always D 5. always E 6. always F";
  const hits = [
    { target: "1", rule_id: "IET-3", quoted_span: "always A", why: longWhy },
    { target: "2", rule_id: "IET-3", quoted_span: "always B", why: longWhy },
    { target: "3", rule_id: "IET-3", quoted_span: "always C", why: longWhy },
    { target: "4", rule_id: "IET-3", quoted_span: "always D", why: longWhy },
    { target: "5", rule_id: "IET-3", quoted_span: "always E", why: longWhy },
    { target: "6", rule_id: "IET-3", quoted_span: "always F", why: longWhy },
  ];
  const { validHits } = validateAndFilterHits(hits, text);
  let total = 0;
  for (const h of validHits) {
    const w = countWords(h.why);
    assert.ok(w <= MAX_HIT_WHY_WORDS, `hit why must be <= ${MAX_HIT_WHY_WORDS} words, got ${w}`);
    total += w;
  }
  assert.ok(total <= MAX_TOTAL_HIT_WHY_WORDS, `total why words must be <= ${MAX_TOTAL_HIT_WHY_WORDS}, got ${total}`);
});

test("IET quality mock: Pali coins always has a recommended option and never outputs 'no option survived'", async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevMock = process.env.IET_LLM_MOCK;
  try {
    (process.env as Record<string, string | undefined>).NODE_ENV = "test";
    process.env.IET_LLM_MOCK = "1";
    const mcq = parseQuestionText(PALI_INLINE);
    const { result } = await runIetElimination(mcq);
    assert.ok(result.recommended_answer);
    assert.equal(result.options.reduce((s, o) => s + o.pct, 0), 100);
    assert.equal(JSON.stringify(result).toLowerCase().includes("no option survived"), false);
  } finally {
    (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
    process.env.IET_LLM_MOCK = prevMock;
  }
});

test("IET quality mock: AI Summit marks A and D <= 15% and B/C higher, sums to 100", async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevMock = process.env.IET_LLM_MOCK;
  try {
    (process.env as Record<string, string | undefined>).NODE_ENV = "test";
    process.env.IET_LLM_MOCK = "1";
    const mcq = parseQuestionText(AI_SUMMIT);
    const { result } = await runIetElimination(mcq);
    const byOpt = Object.fromEntries(result.options.map((o) => [o.option, o]));
    assert.equal(result.options.reduce((s, o) => s + o.pct, 0), 100);
    assert.ok(byOpt.a.pct <= 15);
    assert.ok(byOpt.d.pct <= 15);
    assert.ok(byOpt.b.pct > byOpt.a.pct && byOpt.c.pct > byOpt.d.pct);
    assert.equal(result.confidence, "low");
    assert.ok(result.recommended_answer);
  } finally {
    (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
    process.env.IET_LLM_MOCK = prevMock;
  }
});

test("IET quality legacy: old analysis format normalizes without crashing", () => {
  const legacy = normalizeEliminationResult({
    overall_explanation: "Old format summary.",
    analysis: [
      { option: "a", eliminated: true, explanation: "Extreme." },
      { option: "b", eliminated: false, explanation: "Plausible." },
      { option: "c", eliminated: true, explanation: "False." },
      { option: "d", eliminated: true, explanation: "False." },
    ],
    recommended_answer: "b",
    confidence: "medium",
  });
  assert.ok(legacy);
  assert.equal(legacy.is_legacy, true);
  assert.equal(legacy.recommended_answer, "b");
  assert.equal(legacy.options.reduce((s, o) => s + o.pct, 0), 100);
});
