import type {
  SolvedPaperDocument,
  SolvedQuestionUnified,
  UnifiedOptionLetter,
} from "./solved-schema"

export interface MarkdownMetaOverrides {
  slug?: string
  exam?: string
  examName?: string
  stage?: string
  year?: number
  title?: string
  shortTitle?: string
  subtitle?: string
  examDate?: string
  setCode?: string
  sourceType?: "OFFICIAL" | "MEMORY_BASED"
  answerKeyStatus?: "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
  contentVersion?: number
}

const VALID_LETTERS = new Set<string>(["A", "B", "C", "D", "E"])

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const normalized = raw.replace(/\r\n/g, "\n").replace(/^\uFEFF/, "")
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) return { meta: {}, body: normalized }

  const meta: Record<string, string> = {}
  for (const line of match[1].split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const idx = trimmed.indexOf(":")
    if (idx <= 0) continue
    const key = trimmed.slice(0, idx).trim()
    let val = trimmed.slice(idx + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    meta[key] = val
  }
  return { meta, body: match[2] }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function normalizeSourceType(val?: string): "OFFICIAL" | "MEMORY_BASED" {
  return val?.toUpperCase() === "MEMORY_BASED" ? "MEMORY_BASED" : "OFFICIAL"
}

function normalizeAnswerKeyStatus(
  val?: string
): "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING" {
  const upper = val?.toUpperCase()
  if (upper === "FINAL" || upper === "PROVISIONAL" || upper === "UNOFFICIAL" || upper === "PENDING") {
    return upper
  }
  return "PROVISIONAL"
}

function parseAnswerLine(raw: string): { isDeleted: boolean; letters: UnifiedOptionLetter[]; display?: string } {
  const cleaned = raw.replace(/\*\*/g, "").trim()
  if (/\bDELETED\b/i.test(cleaned)) {
    return { isDeleted: true, letters: [], display: cleaned }
  }
  const letters: UnifiedOptionLetter[] = []
  const matches = cleaned.toUpperCase().matchAll(/\b([A-E])\b/g)
  for (const m of matches) {
    if (VALID_LETTERS.has(m[1]) && !letters.includes(m[1] as UnifiedOptionLetter)) {
      letters.push(m[1] as UnifiedOptionLetter)
    }
  }
  return {
    isDeleted: false,
    letters,
    ...(cleaned && letters.length !== 1 ? { display: cleaned } : {}),
  }
}

function parseQuestionBlock(block: string, fallbackNumber: number): SolvedQuestionUnified | null {
  const lines = block.trim().split("\n")
  if (lines.length === 0) return null

  const headerLine = lines[0].trim()
  const hMatch = headerLine.match(
    /^(?:#{1,4}\s*)?(?:\*\*)?(?:Q(?:uestion)?\.?\s*)(\d+)(?:\s*[:.\-–—]\s*(.*))?$/i
  )
  const qNum = hMatch ? Number(hMatch[1]) : fallbackNumber
  let titleText = (hMatch?.[2] || "").replace(/\*\*/g, "").trim()

  const rest = lines.slice(1)
  const stemLines: string[] = []
  const options: SolvedQuestionUnified["options"] = []
  let answerParsed: { isDeleted: boolean; letters: UnifiedOptionLetter[]; display?: string } | null = null
  const explanationLines: string[] = []

  type Mode = "stem" | "options" | "explanation"
  let mode: Mode = "stem"

  for (const rawLine of rest) {
    const line = rawLine.trim()
    if (!line) {
      if (mode === "stem" && stemLines.length > 0) stemLines.push("")
      else if (mode === "explanation" && explanationLines.length > 0) explanationLines.push("")
      continue
    }

    const ansMatch = line.match(
      /^(?:\*\*)?(?:Correct\s+)?Answer(?:\s+Key)?(?:\*\*)?\s*[:\-–—]\s*(.+)$/i
    )
    if (ansMatch) {
      answerParsed = parseAnswerLine(ansMatch[1])
      mode = "explanation"
      continue
    }

    const expHeaderMatch = line.match(/^(?:#{1,6}\s*)?(?:\*\*)?(?:Detailed\s+)?Explanation(?:\*\*)?\s*:?\s*(.*)$/i)
    if (expHeaderMatch && (mode === "options" || mode === "explanation" || answerParsed)) {
      mode = "explanation"
      if (expHeaderMatch[1].trim()) explanationLines.push(expHeaderMatch[1].trim())
      continue
    }

    const optMatch = line.match(
      /^(?:[-*]\s+)?(?:\*\*)?\(?([A-E])\)?[.)](?:\*\*)?\s+(.+)$/
    )
    if (optMatch && mode !== "explanation") {
      mode = "options"
      const letter = optMatch[1].toUpperCase() as UnifiedOptionLetter
      const text = optMatch[2].trim()
      if (!options.some((o) => o.letter === letter)) {
        options.push({ letter, text: { en: text } })
      }
      continue
    }

    if (mode === "stem") {
      stemLines.push(line)
    } else if (mode === "options") {
      // Continuation line of previous option
      if (options.length > 0) {
        const last = options[options.length - 1]
        last.text = { en: `${last.text.en} ${line}`.trim() }
      }
    } else {
      explanationLines.push(line)
    }
  }

  const questionEn = stemLines.join("\n").trim()
  if (!questionEn && options.length === 0) return null

  if (!titleText) {
    const firstLine = questionEn.split("\n")[0] || `Question ${qNum}`
    titleText = firstLine.length > 90 ? `${firstLine.slice(0, 87).trim()}...` : firstLine
  }

  const expParagraphs = explanationLines
    .join("\n")
    .split(/\n{2,}/)
    .map((p) => p.replace(/^[-*]\s+/gm, "• ").trim())
    .filter(Boolean)

  const letters = answerParsed?.letters ?? []
  const isDeleted = Boolean(answerParsed?.isDeleted)

  return {
    number: qNum,
    sectionCode: "GS",
    title: { en: titleText },
    question: { en: questionEn || titleText },
    options,
    correctAnswers: isDeleted ? [] : letters,
    ...(answerParsed?.display ? { correctAnswerDisplay: { en: answerParsed.display } } : {}),
    isDeleted,
    isMultipleCorrect: !isDeleted && letters.length > 1,
    explanation: expParagraphs.length
      ? [
          {
            heading: { en: "Explanation" },
            paragraphs: expParagraphs.map((p) => ({ en: p })),
          },
        ]
      : [],
    optionNotes: [],
  }
}

/**
 * Parse a Markdown solved PYQ paper into a `SolvedPaperDocument`.
 * Supports optional YAML-like frontmatter (`--- ... ---`) plus `MarkdownMetaOverrides`.
 */
export function parseSolvedPaperMarkdown(
  rawMarkdown: string,
  overrides: MarkdownMetaOverrides = {}
): SolvedPaperDocument {
  const { meta: fm, body } = parseFrontmatter(rawMarkdown)

  // Split body on question headings like `## Q1.`, `### Q12:`, `## Question 3`
  const chunks = body
    .split(/^(?=(?:#{1,4}\s+)(?:Q(?:uestion)?\.?\s*\d+)\b)/gim)
    .map((c) => c.trim())
    .filter((c) => /^(?:#{1,4}\s+)(?:Q(?:uestion)?\.?\s*\d+)\b/i.test(c))

  const questions: SolvedQuestionUnified[] = []
  chunks.forEach((chunk, idx) => {
    const parsed = parseQuestionBlock(chunk, idx + 1)
    if (parsed) questions.push(parsed)
  })

  questions.sort((a, b) => a.number - b.number)

  const titleEn = overrides.title?.trim() || fm.title || "Untitled Solved Paper"
  const shortTitleEn = overrides.shortTitle?.trim() || fm.shortTitle || titleEn
  const slug = slugify(overrides.slug?.trim() || fm.slug || titleEn)
  const exam = (overrides.exam?.trim() || fm.exam || "bpsc").toLowerCase()
  const stage = (overrides.stage?.trim() || fm.stage || "PRELIMS").toUpperCase()
  const yearNum = Number(overrides.year ?? fm.year ?? new Date().getFullYear())
  const year = Number.isFinite(yearNum) && yearNum >= 1990 && yearNum <= 2100 ? Math.floor(yearNum) : new Date().getFullYear()
  const contentVersionNum = Number(overrides.contentVersion ?? fm.contentVersion ?? 1)
  const contentVersion = Number.isInteger(contentVersionNum) && contentVersionNum >= 1 ? contentVersionNum : 1

  const firstNum = questions[0]?.number ?? 1
  const lastNum = questions[questions.length - 1]?.number ?? Math.max(1, questions.length)

  return {
    schemaVersion: 1,
    meta: {
      slug: slug || `solved-paper-${year}`,
      exam,
      examName: { en: overrides.examName?.trim() || fm.examName || exam.toUpperCase() },
      stage,
      year,
      ...(overrides.examDate || fm.examDate ? { examDate: overrides.examDate || fm.examDate } : {}),
      ...(overrides.setCode || fm.setCode ? { setCode: overrides.setCode || fm.setCode } : {}),
      title: { en: titleEn },
      shortTitle: { en: shortTitleEn },
      ...(overrides.subtitle || fm.subtitle ? { subtitle: { en: (overrides.subtitle || fm.subtitle)! } } : {}),
      languages: ["en"],
      sourceType: overrides.sourceType ?? normalizeSourceType(fm.sourceType),
      answerKeyStatus: overrides.answerKeyStatus ?? normalizeAnswerKeyStatus(fm.answerKeyStatus),
      contentVersion,
      status: "DRAFT",
    },
    sections: [
      {
        code: "GS",
        title: { en: "General Studies" },
        start: Math.max(1, firstNum),
        end: Math.max(1, lastNum),
        count: Math.max(1, questions.length),
      },
    ],
    passages: [],
    questions,
  }
}
