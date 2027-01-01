import { countLatexExpressions, formatSolvedMath } from "./solved-math"
import type {
  SolvedContentBlock,
  SolvedPaperDocument,
  SolvedQuestionUnified,
  SolvedTableLocalized,
} from "./solved-schema"

export interface MarkdownMetaInput {
  slug: string
  exam: string
  examName?: string
  stage?: string
  year: number
  examDate?: string
  shift?: string
  setCode?: string
  title: string
  shortTitle?: string
  subtitle?: string
  sourceType?: "OFFICIAL" | "MEMORY_BASED"
  answerKeyStatus?: "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
  totalMarks?: number
  negativeMarks?: number
  durationMinutes?: number
}

export interface MarkdownParseResult {
  document: SolvedPaperDocument
  parseErrors: string[]
  parseWarnings: string[]
  latexConvertedCount: number
  tablesParsedCount: number
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "")
  return trimmed.split("|").map((c) => c.trim())
}

function isTableSeparator(line: string): boolean {
  const cells = splitTableRow(line)
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c))
}

function parseExplanationBlocks(lines: string[]): { blocks: SolvedContentBlock[]; tables: number } {
  const paragraphs: string[] = []
  const bullets: string[] = []
  const tables: SolvedTableLocalized[] = []
  let i = 0

  while (i < lines.length) {
    const raw = lines[i].trim()
    if (!raw) {
      i += 1
      continue
    }

    // Markdown table
    if (
      raw.startsWith("|") &&
      i + 1 < lines.length &&
      lines[i + 1].trim().startsWith("|") &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(raw).map((h) => ({ en: formatSolvedMath(h) }))
      i += 2
      const rows: { en: string }[][] = []
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = splitTableRow(lines[i]).map((c) => ({ en: formatSolvedMath(c) }))
        rows.push(cells)
        i += 1
      }
      if (headers.length > 0 && rows.length > 0) {
        tables.push({ headers, rows })
      }
      continue
    }

    // Bullet item
    const mBullet = raw.match(/^[-*•]\s+(.+)$/)
    if (mBullet) {
      bullets.push(formatSolvedMath(mBullet[1].trim()))
      i += 1
      continue
    }

    // Paragraph (strip leading markdown heading hashes gracefully)
    const cleaned = raw.replace(/^#{1,6}\s+/, "")
    paragraphs.push(formatSolvedMath(cleaned))
    i += 1
  }

  const block: SolvedContentBlock = {}
  if (paragraphs.length > 0) block.paragraphs = paragraphs.map((p) => ({ en: p }))
  if (bullets.length > 0) block.bullets = bullets.map((b) => ({ en: b }))
  if (tables.length > 0) block.tables = tables

  const blocks: SolvedContentBlock[] =
    block.paragraphs || block.bullets || block.tables ? [block] : []
  return { blocks, tables: tables.length }
}

/**
 * Parse a structured Markdown solved-paper file (questions, A-E options, Answer:,
 * explanations, tables, bullets, and optional LaTeX math) into a canonical
 * SolvedPaperDocument ready for schema validation and R2/Neon publishing.
 */
export function parseSolvedPaperMarkdown(
  markdown: string,
  meta: MarkdownMetaInput
): MarkdownParseResult {
  const parseErrors: string[] = []
  const parseWarnings: string[] = []
  const latexConvertedCount = countLatexExpressions(markdown)
  let tablesParsedCount = 0

  const normalized = markdown.replace(/\r\n/g, "\n").replace(/\r/g, "\n")

  // Match headings like "### Q1. ...", "## Q1.", "Q1. ...", "Question 1"
  const headerRe = /^(?:#{1,4}\s*)?(?:Q(\d+)\.|Question\s+(\d+)\b\.?:?)\s*(.*)$/gim
  const matches: Array<{ num: number; rest: string; start: number; end: number }> = []
  let m: RegExpExecArray | null
  while ((m = headerRe.exec(normalized)) !== null) {
    const num = Number(m[1] || m[2])
    matches.push({
      num,
      rest: (m[3] || "").trim(),
      start: m.index,
      end: headerRe.lastIndex,
    })
  }

  if (matches.length === 0) {
    parseErrors.push(
      "No questions detected. Start each question with `Q1. <question text>` or `### Q1. <question text>`."
    )
  }

  const questions: SolvedQuestionUnified[] = []
  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i]
    const nextStart = i + 1 < matches.length ? matches[i + 1].start : normalized.length
    const body = normalized.slice(cur.end, nextStart).trim()
    const bodyLines = body.split("\n")

    const stemLines: string[] = cur.rest ? [cur.rest] : []
    const options: Array<{ letter: "A" | "B" | "C" | "D" | "E"; text: { en: string } }> = []
    let ansLetter: "A" | "B" | "C" | "D" | "E" | null = null
    let ansDisplay = ""
    let isDeleted = false
    let subject: string | undefined
    let topic: string | undefined
    let subTopic: string | undefined
    const explLines: string[] = []
    let mode: "stem" | "opts" | "expl" = "stem"

    for (const rawLine of bodyLines) {
      const s = rawLine.trim()
      if (!s) {
        if (mode === "expl") explLines.push("")
        continue
      }

      const mSubj = s.match(/^(?:\*\*|__)?Subject\s*:(?:\*\*|__)?\s*(.+)$/i)
      if (mSubj) {
        subject = mSubj[1].replace(/\*\*|__/g, "").trim() || undefined
        continue
      }
      const mTopic = s.match(/^(?:\*\*|__)?Topic\s*:(?:\*\*|__)?\s*(.+)$/i)
      if (mTopic) {
        topic = mTopic[1].replace(/\*\*|__/g, "").trim() || undefined
        continue
      }
      const mSubTopic = s.match(/^(?:\*\*|__)?Sub[- ]?topic\s*:(?:\*\*|__)?\s*(.+)$/i)
      if (mSubTopic) {
        subTopic = mSubTopic[1].replace(/\*\*|__/g, "").trim() || undefined
        continue
      }

      if (mode !== "expl") {
        const mOpt = s.match(/^\(([A-E])\)\s*(.+)$/) || s.match(/^([A-E])[).]\s+(.+)$/)
        if (mOpt) {
          const letter = mOpt[1] as "A" | "B" | "C" | "D" | "E"
          if (!options.some((o) => o.letter === letter)) {
            mode = "opts"
            options.push({
              letter,
              text: { en: formatSolvedMath(mOpt[2].trim()) },
            })
            continue
          }
        }

        const mAns = s.match(/^(?:\*\*|__)?(?:Correct\s+)?Answer(?:\s*Key)?\s*:(?:\*\*|__)?\s*(.+)$/i)
        if (mAns) {
          ansDisplay = formatSolvedMath(mAns[1].replace(/\*\*|__/g, "").trim())
          if (/\bDELETED\b/i.test(ansDisplay)) {
            isDeleted = true
          } else {
            const ml = ansDisplay.match(/\(([A-E])\)|\b([A-E])\b/)
            if (ml) ansLetter = (ml[1] || ml[2]) as "A" | "B" | "C" | "D" | "E"
          }
          mode = "expl"
          continue
        }

        if (mode === "stem") {
          stemLines.push(formatSolvedMath(s))
        } else if (mode === "opts" && options.length > 0) {
          // If line looks like an explanation header, switch to expl
          if (/^(?:\*\*)?(?:Explanation|Solution|Concept)\b/i.test(s)) {
            mode = "expl"
            continue
          }
          options[options.length - 1].text.en += " " + formatSolvedMath(s)
        }
      } else {
        if (/^(?:\*\*)?(?:Explanation|Solution)\s*:?(?:\*\*)?$/i.test(s)) continue
        explLines.push(rawLine)
      }
    }

    const questionText = stemLines.join("\n").trim()
    if (!questionText) {
      parseErrors.push(`Q${cur.num}: missing question stem.`)
    }
    if (options.length < 4) {
      parseErrors.push(`Q${cur.num}: expected at least 4 options (A–D/E), found ${options.length}.`)
    }
    if (!isDeleted && !ansLetter) {
      parseErrors.push(`Q${cur.num}: missing valid Answer line (e.g. "Answer: (C)" or "Answer: DELETED").`)
    }

    const { blocks, tables } = parseExplanationBlocks(explLines)
    tablesParsedCount += tables

    const title = questionText.split("\n")[0]?.slice(0, 90).trim() || `Question ${cur.num}`
    questions.push({
      number: cur.num,
      sectionCode: "GS",
      title: { en: title },
      question: { en: questionText },
      options,
      correctAnswers: isDeleted ? [] : ansLetter ? [ansLetter] : [],
      ...(ansDisplay ? { correctAnswerDisplay: { en: ansDisplay } } : {}),
      isDeleted,
      isMultipleCorrect: false,
      explanation: blocks,
      optionNotes: [],
      ...(subject ? { subject } : {}),
      ...(topic ? { topic } : {}),
      ...(subTopic ? { subTopic } : {}),
    })
  }

  if (latexConvertedCount > 0) {
    parseWarnings.push(
      `Converted ${latexConvertedCount} LaTeX math expression(s) to readable Unicode automatically.`
    )
  }

  const document: SolvedPaperDocument = {
    schemaVersion: 1,
    meta: {
      slug: meta.slug.trim().toLowerCase(),
      exam: meta.exam.trim().toLowerCase(),
      examName: { en: (meta.examName || meta.exam.toUpperCase()).trim() },
      stage: (meta.stage || "PRELIMS").trim().toUpperCase(),
      year: Number(meta.year),
      ...(meta.examDate ? { examDate: meta.examDate.trim() } : {}),
      ...(meta.shift ? { shift: meta.shift.trim() } : {}),
      ...(meta.setCode ? { setCode: meta.setCode.trim() } : {}),
      title: { en: meta.title.trim() },
      shortTitle: { en: (meta.shortTitle || meta.title).trim() },
      ...(meta.subtitle ? { subtitle: { en: meta.subtitle.trim() } } : {}),
      sourceType: meta.sourceType || "OFFICIAL",
      answerKeyStatus: meta.answerKeyStatus || "PROVISIONAL",
      ...(meta.totalMarks !== undefined ? { totalMarks: Number(meta.totalMarks) } : {}),
      ...(meta.negativeMarks !== undefined ? { negativeMarks: Number(meta.negativeMarks) } : {}),
      ...(meta.durationMinutes !== undefined ? { durationMinutes: Number(meta.durationMinutes) } : {}),
      languages: ["en"],
      contentVersion: 1,
      status: "DRAFT",
    },
    sections: [
      {
        code: "GS",
        title: { en: "General Studies" },
        count: questions.length,
        start: questions[0]?.number ?? 1,
        end: questions[questions.length - 1]?.number ?? questions.length,
      },
    ],
    passages: [],
    questions,
  }

  return {
    document,
    parseErrors,
    parseWarnings,
    latexConvertedCount,
    tablesParsedCount,
  }
}
