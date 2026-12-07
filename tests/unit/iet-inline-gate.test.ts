import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { computeIetProbabilities } from "../../lib/iet/probability";
import {
  buildGuestPartialResult,
  IET_REDACTION_REGEX,
  redactIetResult,
} from "../../lib/iet/redaction";
import { IetLlmError, runIetElimination } from "../../lib/iet/llm";
import { parseQuestionText } from "../../lib/iet/parser";

test("guest-response builder: full redacted result contains locked fields (before-FAIL), guest partial contains only top-2 + placeholders (after-PASS)", () => {
  const raw = computeIetProbabilities({
    questionType: "standard",
    subject_area: "other",
    statements: [],
    options: [
      "Always true statement",
      "May be true statement",
      "Never true statement",
      "100% certain statement",
    ],
    hits: [
      { target: "a", rule_id: "IET-3", quoted_span: "Always", why: "Extreme word.", source: "detector" },
      { target: "b", rule_id: "IET-18", quoted_span: "May", why: "Possibility modal.", source: "detector" },
      { target: "c", rule_id: "IET-15", quoted_span: "Never", why: "Blanket negative.", source: "detector" },
      { target: "d", rule_id: "IET-6", quoted_span: "100%", why: "Numeric data.", source: "detector" },
    ],
  });
  raw.conclusion = `${raw.conclusion.replace(/\.$/, "")} [IET_NONCE_VERIFY_9911].`;

  // Before-FAIL: full redacted response contains recommended_answer, confidence, conclusion, evidence_s, all 4 options
  const fullRedacted = redactIetResult(raw)!;
  const fullJson = JSON.stringify(fullRedacted);
  assert.ok(fullJson.includes("recommended_answer"));
  assert.ok(fullJson.includes("evidence_s"));
  assert.ok(fullJson.includes("IET_NONCE_VERIFY_9911"));
  assert.equal(fullRedacted.options.length, 4);

  // After-PASS: guest partial contains ONLY top-2 descending % and NO locked fields
  const partial = buildGuestPartialResult(raw, [
    "Always true statement",
    "May be true statement",
    "Never true statement",
    "100% certain statement",
  ]);
  assert.ok(partial);
  assert.equal(partial.visible_options.length, 2);
  assert.equal(partial.locked_count, 2);
  assert.ok(partial.visible_options[0].pct >= partial.visible_options[1].pct);

  const partialJson = JSON.stringify(partial);
  assert.equal(IET_REDACTION_REGEX.test(partialJson), false);
  for (const forbidden of [
    "recommended_answer",
    "confidence",
    "conclusion",
    "statements",
    "evidence_s",
    "evidence_s_prime",
    "polity_economy_warning",
    "subject_area",
    "IET_NONCE_VERIFY_9911",
    "Always true statement", // locked option text must not leak
  ]) {
    assert.equal(partialJson.includes(forbidden), false, `Guest partial leaked: ${forbidden}`);
  }
});

test("guest-response builder: handles ties deterministically (p desc, then letter a < b < c < d)", () => {
  const tiedResult = {
    version: 2,
    question_type: "standard",
    subject_area: "other",
    polity_economy_warning: false,
    statements: [],
    options: [
      { option: "a", p: 0.25, pct: 25, rank: 1, is_recommended: true, is_low_prob: false, reason: "Neutral" },
      { option: "b", p: 0.25, pct: 25, rank: 1, is_recommended: false, is_low_prob: false, reason: "Neutral" },
      { option: "c", p: 0.25, pct: 25, rank: 1, is_recommended: false, is_low_prob: false, reason: "Neutral" },
      { option: "d", p: 0.25, pct: 25, rank: 1, is_recommended: false, is_low_prob: false, reason: "Neutral" },
    ],
    recommended_answer: "a",
    tied: true,
    too_close_to_call: true,
    confidence: "low",
    conclusion: "Tied.",
    calculation_notes: [],
    disclaimer: "Heuristic",
    principle_used: [],
    framing_note: "",
    per_option: [],
  };

  const partial = buildGuestPartialResult(tiedResult, ["Opt A", "Opt B", "Opt C", "Opt D"]);
  assert.ok(partial);
  assert.deepEqual(
    partial.visible_options.map((o) => o.option),
    ["a", "b"]
  );
  assert.equal(partial.locked_count, 2);
});

test("guest-response builder: edge case with fewer than 4 options and too_close_to_call", () => {
  const twoOpt = {
    options: [
      { option: "b", p: 0.52, pct: 52, is_low_prob: false, reason: "Higher" },
      { option: "a", p: 0.48, pct: 48, is_low_prob: false, reason: "Close" },
    ],
    too_close_to_call: true,
  };
  const partial = buildGuestPartialResult(twoOpt, ["Opt A", "Opt B"]);
  assert.ok(partial);
  assert.deepEqual(
    partial.visible_options.map((o) => o.option),
    ["b", "a"]
  );
  assert.equal(partial.locked_count, 0);
  assert.equal(JSON.stringify(partial).includes("too_close_to_call"), false);
});

test("edge case: LLM unavailable (503) path remains unchanged", async () => {
  const prevMock = process.env.IET_LLM_MOCK;
  const prevOrder = process.env.IET_PROVIDER_ORDER;
  const prevGemini = process.env.GEMINI_API_KEY;
  const prevGroq = process.env.GROQ_API_KEY;
  const prevOpenRouter = process.env.OPENROUTER_API_KEY;

  try {
    process.env.IET_LLM_MOCK = "0";
    process.env.IET_PROVIDER_ORDER = "gemini";
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.OPENROUTER_API_KEY;

    const mcq = parseQuestionText("Q?\n(a) A\n(b) B\n(c) C\n(d) D");
    await assert.rejects(
      () => runIetElimination(mcq),
      (err: unknown) => err instanceof IetLlmError && err.statusCode === 503
    );
  } finally {
    if (prevMock !== undefined) process.env.IET_LLM_MOCK = prevMock;
    else delete process.env.IET_LLM_MOCK;
    if (prevOrder !== undefined) process.env.IET_PROVIDER_ORDER = prevOrder;
    else delete process.env.IET_PROVIDER_ORDER;
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
    if (prevGroq !== undefined) process.env.GROQ_API_KEY = prevGroq;
    if (prevOpenRouter !== undefined) process.env.OPENROUTER_API_KEY = prevOpenRouter;
  }
});

test("exhausted-guest response shape: no partial, no locked placeholders, UI has exhausted card", () => {
  const exhaustedResponse = {
    error: "Free guest limit reached. Please log in to continue.",
    code: "GUEST_LIMIT_REACHED",
    loginRequired: true,
  };
  assert.equal("partial" in exhaustedResponse, false);
  assert.equal("locked" in exhaustedResponse, false);
  assert.equal("runId" in exhaustedResponse, false);

  const root = process.cwd();
  const webClient = fs.readFileSync(path.join(root, "components/iet/IetClient.tsx"), "utf8");
  const expoScreen = fs.readFileSync(path.join(root, "apps/mobile/src/app/iet.tsx"), "utf8");
  for (const src of [webClient, expoScreen]) {
    assert.ok(src.includes("Your free guest trial is used"));
    assert.ok(src.includes("Log in to get 5 free MCQ analyses."));
  }
});
