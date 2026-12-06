/**
 * Question parser for UPSCIET Intelligent Elimination Technique (IET).
 *
 * UPSC Prelims MCQs come in three shapes:
 *  - "standard": a stem plus four plain options ((a)-(d), a.-d. or 1)-4));
 *  - "code": numbered statements (1..n) followed by combination options
 *    ("1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2");
 *  - "assertion": "Statement I / II / III" lines followed by four options.
 *
 * The parser keeps the stem and the numbered statements separate from the four
 * options so the model never mistakes a statement for an option.
 */

export const MAX_TOTAL_INPUT_CHARS = 4000;
export const MAX_QUESTION_CHARS = 2000;
export const MAX_OPTION_CHARS = 600;
export const REQUIRED_OPTIONS_COUNT = 4;

export type IetQuestionType = "code" | "assertion" | "standard";

export interface ParsedMcq {
  question: string;
  options: [string, string, string, string];
  /** Detected shape; set by parseQuestionText/classifyQuestionText. */
  questionType?: IetQuestionType;
  /** Stem with the numbered statement lines removed. */
  stem?: string;
  /** Statement-level text, e.g. "1. ...", "Statement II: ...". */
  statements?: string[];
}

export interface ClassifiedQuestion {
  questionType: IetQuestionType;
  stem: string;
  statements: string[];
}

export class IetParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IetParseError";
  }
}

// Reject NUL bytes and non-printable control chars (except \n, \r, \t).
const DISALLOWED_CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/;

const LETTER_MARKER_RE = /(^|[\s(])(?:\(([a-dA-D])\)|([a-dA-D])[.)])\s+/gm;
const NUMBER_MARKER_RE = /(^|[\s(])(?:\((\d{1,2})\)|(\d{1,2})[.)])\s+/gm;

const NUMBERED_ITEM_RE = /(^|[\s(])(?:\((\d{1,2})\)|(\d{1,2})[.)])\s+/g;

const STATEMENT_LINE_RE = /^\s*Statement\s+(I{1,3}|IV)\s*[:\-]\s*(.+)$/im;

// Lines that are the question prompt rather than a statement. Used to stop a
// statement from absorbing "Which of the following is correct?".
const PROMPT_LINE_RE =
  /^\s*(Which of the|Which one of the|Which of these|Select the correct|Choose the correct|In light of the above|In the light of the above|How many of the above|What is the correct|Which of the statements)/i;

interface Marker {
  /** Start of the marker itself (the "(" or the label). */
  index: number;
  /** End of the marker including trailing whitespace. */
  end: number;
  label: string;
}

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

  const totalChars = question.length + options.reduce((sum, opt) => sum + opt.length, 0);
  if (totalChars > MAX_TOTAL_INPUT_CHARS) {
    throw new IetParseError(`Total input exceeds ${MAX_TOTAL_INPUT_CHARS} characters.`);
  }

  return { question, options };
}

function collectMarkers(text: string, regex: RegExp): Marker[] {
  const markers: Marker[] = [];
  regex.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const prefix = match[1] ?? "";
    const label = (match[2] ?? match[3] ?? "").toLowerCase();
    if (!label) continue;
    markers.push({
      index: match.index + prefix.length,
      end: match.index + match[0].length,
      label,
    });
  }
  return markers;
}

function findRuns(markers: Marker[], sequence: string[]): Marker[][] {
  const runs: Marker[][] = [];
  for (let i = 0; i + sequence.length <= markers.length; i += 1) {
    let matches = true;
    for (let j = 0; j < sequence.length; j += 1) {
      if (markers[i + j].label !== sequence[j]) {
        matches = false;
        break;
      }
    }
    if (matches) {
      runs.push(markers.slice(i, i + sequence.length));
    }
  }
  return runs;
}

/**
 * Pick the option block. Both letter markers (a-d) and number markers (1-4)
 * are candidates; the LAST complete ascending run wins, because options always
 * follow the numbered statements.
 */
function pickOptionRun(text: string): Marker[] | null {
  const letterMarkers = collectMarkers(text, LETTER_MARKER_RE);
  const numberMarkers = collectMarkers(text, NUMBER_MARKER_RE);

  const runs = [
    ...findRuns(letterMarkers, ["a", "b", "c", "d"]),
    ...findRuns(numberMarkers, ["1", "2", "3", "4"]),
  ];
  if (runs.length === 0) return null;

  runs.sort((a, b) => a[a.length - 1].index - b[b.length - 1].index);
  return runs[runs.length - 1];
}

function isSequentialFromOne(statements: string[]): boolean {
  const numbers = statements
    .map((statement) => Number.parseInt(statement, 10))
    .filter((value) => Number.isFinite(value));
  if (numbers.length < 2) return false;
  return numbers.every((value, index) => value === index + 1);
}

interface StatementExtraction {
  statements: string[];
  /** Line indexes fully consumed by statement extraction. */
  consumed: Set<number>;
}

function extractNumberedStatements(lines: string[]): StatementExtraction {
  const statements: string[] = [];
  const consumed = new Set<number>();
  let lastStatementLine = -1;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    if (!line.trim()) continue;
    if (PROMPT_LINE_RE.test(line)) continue;

    NUMBERED_ITEM_RE.lastIndex = 0;
    const markers: { start: number; contentStart: number; num: number }[] = [];
    let match: RegExpExecArray | null;
    while ((match = NUMBERED_ITEM_RE.exec(line)) !== null) {
      const prefix = match[1] ?? "";
      const num = Number.parseInt(match[2] ?? match[3] ?? "", 10);
      if (!Number.isFinite(num)) continue;
      markers.push({
        start: match.index + prefix.length,
        contentStart: match.index + match[0].length,
        num,
      });
    }

    if (markers.length === 0) {
      // A wrapped continuation of the previous statement.
      if (statements.length > 0 && lastStatementLine === lineIndex - 1) {
        statements[statements.length - 1] = `${statements[statements.length - 1]} ${line.trim()}`;
        consumed.add(lineIndex);
      }
      continue;
    }

    markers.forEach((marker, index) => {
      const end = index + 1 < markers.length ? markers[index + 1].start : line.length;
      const content = line.slice(marker.contentStart, end).trim();
      if (!content) return;
      statements.push(`${marker.num}. ${content}`);
    });
    consumed.add(lineIndex);
    lastStatementLine = lineIndex;
  }

  return { statements, consumed };
}

function extractAssertionStatements(lines: string[]): StatementExtraction {
  const statements: string[] = [];
  const consumed = new Set<number>();
  let lastStatementLine = -1;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    if (!line.trim()) continue;
    if (PROMPT_LINE_RE.test(line)) continue;

    const match = line.match(STATEMENT_LINE_RE);
    if (match) {
      statements.push(`Statement ${match[1].toUpperCase()}: ${match[2].trim()}`);
      consumed.add(lineIndex);
      lastStatementLine = lineIndex;
    } else if (statements.length > 0 && lastStatementLine === lineIndex - 1) {
      statements[statements.length - 1] = `${statements[statements.length - 1]} ${line.trim()}`;
      consumed.add(lineIndex);
    }
  }

  return { statements, consumed };
}

function buildStem(lines: string[], consumed: Set<number>, fallback: string): string {
  const remaining = lines
    .filter((_, index) => !consumed.has(index))
    .map((line) => line.trim())
    .filter(Boolean);
  const stem = remaining.join("\n").trim();
  return stem || fallback.trim();
}

/**
 * Classify an already-extracted question (text only, no options) into
 * code / assertion / standard, and split the stem from the statements.
 */
export function classifyQuestionText(question: string): ClassifiedQuestion {
  const text = question.replace(/\r\n/g, "\n").trim();
  const lines = text.split("\n");

  if (STATEMENT_LINE_RE.test(text)) {
    const { statements, consumed } = extractAssertionStatements(lines);
    return {
      questionType: "assertion",
      stem: buildStem(lines, consumed, text),
      statements,
    };
  }

  const { statements, consumed } = extractNumberedStatements(lines);
  if (statements.length >= 2 && isSequentialFromOne(statements)) {
    return {
      questionType: "code",
      stem: buildStem(lines, consumed, text),
      statements,
    };
  }

  return { questionType: "standard", stem: text, statements: [] };
}

/**
 * Parse raw MCQ text into a validated { question, options } structure plus the
 * detected question type, stem and statement list.
 */
export function parseQuestionText(rawInput: unknown): ParsedMcq {
  const text = assertValidText(rawInput, "Question text");

  if (text.length > MAX_TOTAL_INPUT_CHARS) {
    throw new IetParseError(`Input exceeds ${MAX_TOTAL_INPUT_CHARS} characters.`);
  }

  const optionRun = pickOptionRun(text);

  let questionText = "";
  let options: string[] = [];

  if (!optionRun) {
    // Fallback: split by non-empty lines if no clear option markers (Q + last 4 lines)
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
    questionText = text.slice(0, optionRun[0].index).trim();
    options = optionRun.map((marker, index) => {
      const end = index + 1 < optionRun.length ? optionRun[index + 1].index : text.length;
      return text.slice(marker.end, end).trim();
    });
  }

  if (options.length < REQUIRED_OPTIONS_COUNT) {
    throw new IetParseError(
      `Found only ${options.length} option(s). Exactly 4 options (a, b, c, d) are required.`
    );
  }

  const base = validateParsedMcq(questionText, options.slice(0, REQUIRED_OPTIONS_COUNT));
  const classified = classifyQuestionText(base.question);

  return {
    ...base,
    questionType: classified.questionType,
    stem: classified.stem,
    statements: classified.statements,
  };
}
