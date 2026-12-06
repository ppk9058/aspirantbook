import test from "node:test";
import assert from "node:assert/strict";

import { parseQuestionText } from "../../lib/iet/parser";
import {
  applyResultInvariants,
  countWords,
  enforceResultLimits,
  MAX_REASON_WORDS,
  MAX_TOTAL_REASONING_WORDS,
  postProcessResult,
  type IetEliminationResult,
} from "../../lib/iet/format";
import { parseAndValidateEliminationOutput, runIetElimination } from "../../lib/iet/llm";

const PALI_INLINE = `With reference to the Pali canon, consider the following statements:
1. Emergence of urban life
2. Transition to a money economy
Which of the following is correct?
(A) 1 only (B) 2 only (C) Both 1 and 2 (D) Neither 1 nor 2`;

const AI_SUMMIT = `With reference to the AI Impact Summit, consider the following statements:
1. It was held in India.
2. It produced a legally binding treaty.
3. It discussed AI governance.
Which of the statements given above is/are correct?
(a) 1 and 2 only
(b) 1 and 3 only
(c) 3 only
(d) 1, 2 and 3`;

test("IET quality post-process: 2+ survivors null the recommendation and downgrade high confidence", () => {
  const raw: IetEliminationResult = {
    principle_used: ["IET-3: Extreme / Absolute Words"],
    framing_note: "Statement 2 is absolute. Two options remain.",
    per_option: [
      { option: "a", status: "eliminated", reason: "Carries statement 2.", rule_id: "IET-3" },
      { option: "b", status: "kept", reason: "Statements 1 and 3 only.", rule_id: null },
      { option: "c", status: "kept", reason: "Statement 3 only.", rule_id: null },
      { option: "d", status: "eliminated", reason: "Carries statement 2.", rule_id: "IET-19" },
    ],
    surviving_options: [],
    recommended_answer: "a",
    confidence: "high",
  };
  const processed = postProcessResult(raw);
  assert.deepEqual(processed.surviving_options, ["b", "c"]);
  assert.equal(processed.recommended_answer, null);
  assert.equal(processed.confidence, "medium");
});

test("IET quality post-process: one survivor keeps only a valid recommendation", () => {
  const processed = postProcessResult({
    principle_used: [],
    framing_note: "One option remains.",
    per_option: [
      { option: "a", status: "eliminated", reason: "Rule 1.", rule_id: "IET-3" },
      { option: "b", status: "eliminated", reason: "Rule 2.", rule_id: "IET-6" },
      { option: "c", status: "kept", reason: "No rule applies.", rule_id: null },
      { option: "d", status: "eliminated", reason: "Rule 3.", rule_id: "IET-8" },
    ],
    surviving_options: [],
    recommended_answer: "a",
    confidence: "high",
  });
  assert.deepEqual(processed.surviving_options, ["c"]);
  // "a" was eliminated, so the stale recommendation is nulled, not promoted.
  assert.equal(processed.recommended_answer, null);

  const valid = postProcessResult({
    ...processed,
    recommended_answer: "c",
    confidence: "high",
  });
  assert.equal(valid.recommended_answer, "c");
  assert.equal(valid.confidence, "high");
});

test("IET quality limits: 25-word reasons, 2-sentence framing and 150-word total", () => {
  const longReason = Array.from({ length: 40 }, (_, i) => `word${i}`).join(" ");
  const longFraming =
    "First sentence here. Second sentence here. Third sentence here. Fourth sentence here.";
  const raw: IetEliminationResult = {
    principle_used: [
      "IET-3: Extreme / Absolute Words with a very long explanatory tail that should be cut",
      "IET-6: Modified Truth with another long explanatory tail that should also be cut",
      "IET-8: Wider vs Narrower Scope with more words than necessary",
    ],
    framing_note: longFraming,
    per_option: [
      { option: "a", status: "eliminated", reason: longReason, rule_id: "IET-3" },
      { option: "b", status: "kept", reason: longReason, rule_id: null },
      { option: "c", status: "kept", reason: longReason, rule_id: null },
      { option: "d", status: "eliminated", reason: longReason, rule_id: "IET-6" },
    ],
    surviving_options: ["b", "c"],
    recommended_answer: null,
    confidence: "medium",
  };
  const limited = enforceResultLimits(raw);
  for (const option of limited.per_option) {
    assert.ok(
      countWords(option.reason) <= MAX_REASON_WORDS,
      `reason must be <= ${MAX_REASON_WORDS} words, got ${countWords(option.reason)}`
    );
  }
  const sentenceCount = limited.framing_note
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean).length;
  assert.ok(sentenceCount <= 2, `framing must be <= 2 sentences, got ${sentenceCount}`);
  const total =
    countWords(limited.framing_note) +
    limited.per_option.reduce((sum, option) => sum + countWords(option.reason), 0) +
    limited.principle_used.reduce((sum, principle) => sum + countWords(principle), 0);
  assert.ok(
    total <= MAX_TOTAL_REASONING_WORDS,
    `total reasoning must be <= ${MAX_TOTAL_REASONING_WORDS}, got ${total}`
  );
});

test("IET quality validation: JSON with 2 survivors and high confidence is normalised", () => {
  const payload = JSON.stringify({
    principle_used: ["IET-3: Extreme / Absolute Words"],
    framing_note: "Statement 2 is absolute. Options A and D carry it.",
    per_option: [
      { option: "a", status: "eliminated", reason: "Carries statement 2.", rule_id: "IET-3" },
      { option: "b", status: "kept", reason: "Only statements 1 and 3.", rule_id: null },
      { option: "c", status: "kept", reason: "Only statement 3.", rule_id: null },
      { option: "d", status: "eliminated", reason: "Carries statement 2.", rule_id: "IET-19" },
    ],
    surviving_options: ["b", "c"],
    recommended_answer: "b",
    confidence: "high",
  });
  const validated = parseAndValidateEliminationOutput(payload);
  assert.equal(validated.recommended_answer, null);
  assert.equal(validated.confidence, "medium");
  assert.deepEqual(validated.surviving_options, ["b", "c"]);
});

test("IET quality mock: Pali survivors = [C], recommended = C", async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevMock = process.env.IET_LLM_MOCK;
  try {
    (process.env as Record<string, string | undefined>).NODE_ENV = "test";
    process.env.IET_LLM_MOCK = "1";
    const mcq = parseQuestionText(PALI_INLINE);
    const { result } = await runIetElimination(mcq);
    assert.deepEqual(result.surviving_options, ["c"]);
    assert.equal(result.recommended_answer, "c");
    assert.equal(result.per_option.find((o) => o.option === "c")?.status, "kept");
  } finally {
    (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
    process.env.IET_LLM_MOCK = prevMock;
  }
});

test("IET quality mock: AI Summit 'legally binding' eliminates A and D, survivors = [B, C], recommended = null", async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevMock = process.env.IET_LLM_MOCK;
  try {
    (process.env as Record<string, string | undefined>).NODE_ENV = "test";
    process.env.IET_LLM_MOCK = "1";
    const mcq = parseQuestionText(AI_SUMMIT);
    const { result } = await runIetElimination(mcq);
    assert.equal(result.per_option.find((o) => o.option === "a")?.status, "eliminated");
    assert.equal(result.per_option.find((o) => o.option === "d")?.status, "eliminated");
    assert.deepEqual(result.surviving_options, ["b", "c"]);
    assert.equal(result.recommended_answer, null);
    assert.notEqual(result.confidence, "high");
    assert.ok(
      result.per_option.find((o) => o.option === "a")?.rule_id?.startsWith("IET-"),
      "elimination must cite an IET rule id"
    );
  } finally {
    (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
    process.env.IET_LLM_MOCK = prevMock;
  }
});

test("IET quality invariants: applyResultInvariants recomputes survival from per_option", () => {
  const invariant = applyResultInvariants({
    principle_used: [],
    framing_note: "",
    per_option: [
      { option: "a", status: "kept", reason: "kept", rule_id: null },
      { option: "b", status: "kept", reason: "kept", rule_id: null },
      { option: "c", status: "kept", reason: "kept", rule_id: null },
      { option: "d", status: "kept", reason: "kept", rule_id: null },
    ],
    surviving_options: [],
    recommended_answer: null,
    confidence: "high",
  });
  assert.deepEqual(invariant.surviving_options, ["a", "b", "c", "d"]);
  assert.equal(invariant.recommended_answer, null);
  assert.equal(invariant.confidence, "medium");
});
