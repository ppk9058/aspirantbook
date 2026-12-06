import test from "node:test";
import assert from "node:assert/strict";

import { parseQuestionText } from "../../lib/iet/parser";

const PALI_INLINE = `With reference to the Pali canon, consider the following statements:
1. Emergence of urban life
2. Transition to a money economy
Which of the following is correct?
(A) 1 only (B) 2 only (C) Both 1 and 2 (D) Neither 1 nor 2`;

const PALI_MULTILINE = `Consider the following statements regarding Pali literature:
1. Emergence of urban life 2. Transition to a money economy
Which of the following is correct?
(A) 1 only
(B) 2 only
(C) Both 1 and 2
(D) Neither 1 nor 2`;

const ASSERTION = `Consider the following statements regarding chalk and clay:
Statement I: Chalk is a form of limestone.
Statement II: Clay is a type of soil.
Statement III: Both are used in pottery.
Which one of the following is correct?
(a) Both Statement II and III are correct and both explain Statement I
(b) Both Statement II and III are correct but do not explain Statement I
(c) Statement I is correct but Statement II is not
(d) Statement I is incorrect but Statement II is correct`;

const AI_SUMMIT = `With reference to the AI Impact Summit, consider the following statements:
1. It was held in India.
2. It produced a legally binding treaty.
3. It discussed AI governance.
Which of the statements given above is/are correct?
(a) 1 and 2 only
(b) 1 and 3 only
(c) 3 only
(d) 1, 2 and 3`;

test("IET quality parser: Pali code question keeps statements out of the options (inline options)", () => {
  const parsed = parseQuestionText(PALI_INLINE);
  assert.equal(parsed.questionType, "code");
  assert.equal(parsed.statements?.length, 2);
  assert.deepEqual(parsed.options, ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"]);
  assert.match(parsed.statements?.[0] ?? "", /Emergence of urban life/);
  assert.match(parsed.statements?.[1] ?? "", /Transition to a money economy/);
  assert.match(parsed.question, /Emergence of urban life/);
  assert.doesNotMatch(parsed.stem ?? "", /Emergence of urban life/);
  // The numbered statements must never be mistaken for options.
  assert.equal(parsed.options.some((option) => /Emergence|Transition/.test(option)), false);
});

test("IET quality parser: Pali code question with a numbered in-stem list on one line", () => {
  const parsed = parseQuestionText(PALI_MULTILINE);
  assert.equal(parsed.questionType, "code");
  assert.deepEqual(parsed.statements, [
    "1. Emergence of urban life",
    "2. Transition to a money economy",
  ]);
  assert.deepEqual(parsed.options, ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"]);
  assert.match(parsed.stem ?? "", /Which of the following is correct\?/);
});

test("IET quality parser: Statement I/II/III assertion keeps the real (a)-(d) options", () => {
  const parsed = parseQuestionText(ASSERTION);
  assert.equal(parsed.questionType, "assertion");
  assert.equal(parsed.statements?.length, 3);
  assert.deepEqual(parsed.options, [
    "Both Statement II and III are correct and both explain Statement I",
    "Both Statement II and III are correct but do not explain Statement I",
    "Statement I is correct but Statement II is not",
    "Statement I is incorrect but Statement II is correct",
  ]);
  assert.match(parsed.statements?.[0] ?? "", /^Statement I:/);
  assert.match(parsed.statements?.[2] ?? "", /^Statement III:/);
});

test("IET quality parser: AI Impact Summit code question extracts 3 statements and 4 combos", () => {
  const parsed = parseQuestionText(AI_SUMMIT);
  assert.equal(parsed.questionType, "code");
  assert.deepEqual(parsed.statements, [
    "1. It was held in India.",
    "2. It produced a legally binding treaty.",
    "3. It discussed AI governance.",
  ]);
  assert.deepEqual(parsed.options, [
    "1 and 2 only",
    "1 and 3 only",
    "3 only",
    "1, 2 and 3",
  ]);
});

test("IET quality parser: existing (a)-(d) and 1)-4) formats still parse as standard", () => {
  const paren = parseQuestionText(`Consider the following statements:
(a) Only one
(b) Only two
(c) All three
(d) None`);
  assert.equal(paren.questionType, "standard");
  assert.equal(paren.statements?.length, 0);
  assert.deepEqual(paren.options, ["Only one", "Only two", "All three", "None"]);

  const numbered = parseQuestionText(`Capital of India?
1) Mumbai
2) Kolkata
3) New Delhi
4) Chennai`);
  assert.equal(numbered.questionType, "standard");
  assert.deepEqual(numbered.options, ["Mumbai", "Kolkata", "New Delhi", "Chennai"]);
});

test("IET quality parser: code options never absorb the numbered statements", () => {
  const parsed = parseQuestionText(PALI_MULTILINE);
  for (const option of parsed.options) {
    assert.doesNotMatch(option, /^\s*\d+\.\s/);
  }
});
