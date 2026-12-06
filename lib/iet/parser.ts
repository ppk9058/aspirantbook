/**
 * Question parser for UPSCIET Intelligent Elimination Technique (IET).
 * TypeScript port of UPSCIET backend/app/services/question_parser.py
 * with strict input validation and length caps.
 */

export const MAX_TOTAL_INPUT_CHARS = 4000;
export const MAX_QUESTION_CHARS = 2000;
export const MAX_OPTION_CHARS = 600;
export const REQUIRED_OPTIONS_COUNT = 4;

export interface ParsedMcq {
  question: string;
  options: [string, string, string, string];
}

export class IetParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IetParseError";
  }
}

// Reject NUL bytes and non-printable control chars (except \n, \r, \t).
const DISALLOWED_CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/;

// Matches "(a) text", "a) text", "a. text", "(1) text", "1) text", "1. text" at line starts.
const OPTION_LINE_RE = /^\s*\(?([a-dA-D1-4])\)?[\.\)]\s+(.*)/gm;

function assertValidText(value: unknown, label: string): string {
  if (typeof value !== "string") {
    throw new IetParseError(`${label} must be plain text.`);
  }
  if (DISALLOWED_CONTROL_CHARS_RE.test(value)) {
    throw new IetParseError(`${label} contains unsupported control or binary characters.`);
  }
  const normalized = value.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    throw new IetParseError(`${label} cannot be empty.`);
  }
  return normalized;
}

export function validateParsedMcq(questionRaw: unknown, optionsRaw: unknown): ParsedMcq {
  const question = assertValidText(questionRaw, "Question");
  if (question.length > MAX_QUESTION_CHARS) {
    throw new IetParseError(`Question exceeds ${MAX_QUESTION_CHARS} characters.`);
  }

  if (!Array.isArray(optionsRaw) || optionsRaw.length !== REQUIRED_OPTIONS_COUNT) {
    throw new IetParseError("Exactly 4 non-empty options (a, b, c, d) are required.");
  }

  const options = optionsRaw.map((opt, idx) => {
    const label = `Option (${String.fromCharCode(97 + idx)})`;
    const cleaned = assertValidText(opt, label);
    if (cleaned.length > MAX_OPTION_CHARS) {
      throw new IetParseError(`${label} exceeds ${MAX_OPTION_CHARS} characters.`);
    }
    return cleaned;
  }) as [string, string, string, string];

  const totalChars =
    question.length + options.reduce((sum, opt) => sum + opt.length, 0);
  if (totalChars > MAX_TOTAL_INPUT_CHARS) {
    throw new IetParseError(`Total input exceeds ${MAX_TOTAL_INPUT_CHARS} characters.`);
  }

  return { question, options };
}

/**
 * Parse raw MCQ text into a validated { question, options } structure.
 */
export function parseQuestionText(rawInput: unknown): ParsedMcq {
  const text = assertValidText(rawInput, "Question text");

  if (text.length > MAX_TOTAL_INPUT_CHARS) {
    throw new IetParseError(`Input exceeds ${MAX_TOTAL_INPUT_CHARS} characters.`);
  }

  const matches = Array.from(text.matchAll(OPTION_LINE_RE));

  let questionText = "";
  let options: string[] = [];

  if (matches.length === 0) {
    // Fallback: split by non-empty lines if no clear option markers (Q + 4 options)
    const parts = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (parts.length >= 5) {
      questionText = parts.slice(0, -4).join("\n");
      options = parts.slice(-4);
    } else {
      throw new IetParseError(
        "Could not detect 4 options. Format options as (a), (b), (c), (d) or place each on its own line."
      );
    }
  } else {
    const firstOptionIdx = matches[0].index ?? 0;
    questionText = text.slice(0, firstOptionIdx).trim();
    options = matches.map((m) => (m[2] ?? "").trim());
  }

  if (options.length < REQUIRED_OPTIONS_COUNT) {
    throw new IetParseError(
      `Found only ${options.length} option(s). Exactly 4 options (a, b, c, d) are required.`
    );
  }

  return validateParsedMcq(questionText, options.slice(0, REQUIRED_OPTIONS_COUNT));
}
