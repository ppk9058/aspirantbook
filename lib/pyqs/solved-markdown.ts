import type {
  SolvedContentBlock,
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
  shift?: string
  setCode?: string
  examDate?: string
  title?: string
  shortTitle?: string
  subtitle?: string
  totalMarks?: number
  durationMinutes?: number
  marksPerQuestion?: number
  negativeMarks?: number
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

function parseOptionalNum(val: unknown): number | undefined {
  if (typeof val === "number" && Number.isFinite(val)) return val
  if (typeof val === "string" && val.trim()) {
    const n = Number(val)
    return Number.isFinite(n) ? n : undefined
  }
  return undefined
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

function parseImageLine(line: string): { url: string; alt: { en: string } } | null {
  const m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/)
  if (!m) return null
  const url = m[2].trim()
  if (!url.startsWith("/") && !/^https?:\/\//i.test(url)) return null
  const altText = m[1].trim() || "Diagram"
  return { url, alt: { en: altText } }
}

function parseQuestionBlock(
  block: string,
  fallbackNumber: number,
  sectionCode: string,
  sectionTitle: string
): SolvedQuestionUnified | null {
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
  const stemLinesHi: string[] = []
  const stemImages: { url: string; alt: { en: string } }[] = []
  const options: SolvedQuestionUnified["options"] = []
  const optionsHi = new Map<UnifiedOptionLetter, string>()
  let answerParsed: { isDeleted: boolean; letters: UnifiedOptionLetter[]; display?: string } | null = null
  const explanationLines: string[] = []
  const explanationLinesHi: string[] = []
  const explanationImages: { url: string; alt: { en: string } }[] = []
  const formulas: string[] = []

  type Mode = "stem" | "stem_hi" | "options" | "explanation" | "explanation_hi"
  let mode: Mode = "stem"

  for (const rawLine of rest) {
    const line = rawLine.trim()
    if (!line) {
      if (mode === "stem" && stemLines.length > 0) stemLines.push("")
      else if (mode === "stem_hi" && stemLinesHi.length > 0) stemLinesHi.push("")
      else if (mode === "explanation" && explanationLines.length > 0) explanationLines.push("")
      else if (mode === "explanation_hi" && explanationLinesHi.length > 0) explanationLinesHi.push("")
      continue
    }

    // Markdown image `![alt](url)`
    const img = parseImageLine(line)
    if (img) {
      if (mode === "explanation" || mode === "explanation_hi") explanationImages.push(img)
      else stemImages.push(img)
      continue
    }

    // Formula markers: `**Formula:** ...` or `$$ ... $$`
    const formulaPrefix = line.match(/^(?:\*\*)?Formula(?:\*\*)?\s*[:\-–—]\s*(.+)$/i)
    if (formulaPrefix) {
      formulas.push(formulaPrefix[1].trim())
      continue
    }
    const blockMath = line.match(/^\$\$\s*([\s\S]+?)\s*\$\$$/)
    if (blockMath) {
      formulas.push(blockMath[1].trim())
      continue
    }

    // Optional Hindi question marker
    const qHiMatch = line.match(/^(?:\*\*)?Question\s*\(HI\)(?:\*\*)?\s*:\s*(.*)$/i)
    if (qHiMatch) {
      mode = "stem_hi"
      if (qHiMatch[1].trim()) stemLinesHi.push(qHiMatch[1].trim())
      continue
    }

    // Optional Hindi option marker `**A (HI):** ...`
    const optHiMatch = line.match(/^(?:[-*]\s+)?(?:\*\*)?([A-E])\s*\(HI\)(?:\*\*)?\s*:\s*(.+)$/i)
    if (optHiMatch) {
      optionsHi.set(optHiMatch[1].toUpperCase() as UnifiedOptionLetter, optHiMatch[2].trim())
      continue
    }

    // Answer line
    const ansMatch = line.match(
      /^(?:\*\*)?(?:Correct\s+)?Answer(?:\s+Key)?(?:\*\*)?\s*[:\-–—]\s*(.+)$/i
    )
    if (ansMatch) {
      answerParsed = parseAnswerLine(ansMatch[1])
      mode = "explanation"
      continue
    }

    // Optional Hindi explanation marker
    const expHiMatch = line.match(/^(?:#{1,6}\s*)?(?:\*\*)?(?:Detailed\s+)?Explanation\s*\(HI\)(?:\*\*)?\s*:?\s*(.*)$/i)
    if (expHiMatch) {
      mode = "explanation_hi"
      if (expHiMatch[1].trim()) explanationLinesHi.push(expHiMatch[1].trim())
      continue
    }

    // English explanation marker
    const expHeaderMatch = line.match(/^(?:#{1,6}\s*)?(?:\*\*)?(?:Detailed\s+)?Explanation(?:\*\*)?\s*:?\s*(.*)$/i)
    if (expHeaderMatch && (mode === "options" || mode === "explanation" || mode === "explanation_hi" || answerParsed)) {
      mode = "explanation"
      if (expHeaderMatch[1].trim()) explanationLines.push(expHeaderMatch[1].trim())
      continue
    }

    // Standard option line: `A) ...`, `(A) ...`, `A. ...`, `- **A)** ...`
    const optMatch = line.match(/^(?:[-*]\s+)?(?:\*\*)?\(?([A-E])\)?[.)](?:\*\*)?\s+(.+)$/)
    if (optMatch && mode !== "explanation" && mode !== "explanation_hi") {
      mode = "options"
      const letter = optMatch[1].toUpperCase() as UnifiedOptionLetter
      const text = optMatch[2].trim()
      if (!options.some((o) => o.letter === letter)) {
        options.push({ letter, text: { en: text } })
      }
      continue
    }

    if (mode === "stem") stemLines.push(line)
    else if (mode === "stem_hi") stemLinesHi.push(line)
    else if (mode === "options") {
      if (options.length > 0) {
        const last = options[options.length - 1]
        last.text = { ...last.text, en: `${last.text.en} ${line}`.trim() }
      }
    } else if (mode === "explanation_hi") explanationLinesHi.push(line)
    else explanationLines.push(line)
  }

  // Merge optional Hindi option text
  for (const opt of options) {
    const hi = optionsHi.get(opt.letter)
    if (hi) opt.text.hi = hi
  }

  const questionEn = stemLines.join("\n").trim()
  const questionHi = stemLinesHi.join("\n").trim()
  if (!questionEn && options.length === 0) return null

  if (!titleText) {
    const firstLine = questionEn.split("\n")[0] || `Question ${qNum}`
    titleText = firstLine.length > 90 ? `${firstLine.slice(0, 87).trim()}...` : firstLine
  }

  const expParagraphsEn = explanationLines
    .join("\n")
    .split(/\n{2,}/)
    .map((p) => p.replace(/^[-*]\s+/gm, "• ").trim())
    .filter(Boolean)
  const expParagraphsHi = explanationLinesHi
    .join("\n")
    .split(/\n{2,}/)
    .map((p) => p.replace(/^[-*]\s+/gm, "• ").trim())
    .filter(Boolean)

  const explanationBlocks: SolvedContentBlock[] = []
  if (expParagraphsEn.length > 0 || formulas.length > 0 || explanationImages.length > 0) {
    explanationBlocks.push({
      heading: { en: "Explanation", ...(expParagraphsHi.length > 0 ? { hi: "व्याख्या" } : {}) },
      ...(expParagraphsEn.length > 0
        ? {
            paragraphs: expParagraphsEn.map((en, i) => ({
              en,
              ...(expParagraphsHi[i] ? { hi: expParagraphsHi[i] } : {}),
            })),
          }
        : {}),
      ...(formulas.length > 0 ? { formula: formulas.join("\n") } : {}),
      ...(explanationImages.length > 0 ? { images: explanationImages } : {}),
    })
  }

  const letters = answerParsed?.letters ?? []
  const isDeleted = Boolean(answerParsed?.isDeleted)

  return {
    number: qNum,
    sectionCode,
    section: { en: sectionTitle },
    title: { en: titleText },
    question: { en: questionEn || titleText, ...(questionHi ? { hi: questionHi } : {}) },
    ...(stemImages.length > 0 ? { images: stemImages } : {}),
    options,
    correctAnswers: isDeleted ? [] : letters,
    ...(answerParsed?.display ? { correctAnswerDisplay: { en: answerParsed.display } } : {}),
    isDeleted,
    isMultipleCorrect: !isDeleted && letters.length > 1,
    explanation: explanationBlocks,
    optionNotes: [],
  }
}

/**
 * Parse a Markdown solved PYQ paper into a `SolvedPaperDocument`.
 * Supports optional YAML-like frontmatter, multi-section headings (`# Section A: Title`),
 * 4 or 5 options (A–E), optional Hindi markers, maths formulas, and Markdown images.
 */
export function parseSolvedPaperMarkdown(
  rawMarkdown: string,
  overrides: MarkdownMetaOverrides = {}
): SolvedPaperDocument {
  const { meta: fm, body } = parseFrontmatter(rawMarkdown)

  let currentSectionCode = "GS"
  let currentSectionTitle = "General Studies"
  const sectionOrder: string[] = []
  const sectionTitles = new Map<string, string>()
  const sectionQuestions = new Map<string, number[]>()

  const lines = body.split("\n")
  const chunks: { code: string; title: string; text: string }[] = []
  let activeChunk: { code: string; title: string; lines: string[] } | null = null

  const flushChunk = () => {
    if (activeChunk && activeChunk.lines.length > 0) {
      chunks.push({
        code: activeChunk.code,
        title: activeChunk.title,
        text: activeChunk.lines.join("\n").trim(),
      })
    }
    activeChunk = null
  }

  for (const line of lines) {
    const secMatch = line.match(/^#{1,3}\s+Section\s+([A-Za-z0-9_-]+)\s*[:.\-–—]\s*(.+)$/i)
    if (secMatch) {
      flushChunk()
      currentSectionCode = secMatch[1].trim().toUpperCase()
      currentSectionTitle = secMatch[2].trim()
      if (!sectionTitles.has(currentSectionCode)) {
        sectionOrder.push(currentSectionCode)
        sectionTitles.set(currentSectionCode, currentSectionTitle)
      }
      continue
    }

    if (/^(?:#{1,4}\s+)(?:Q(?:uestion)?\.?\s*\d+)\b/i.test(line.trim())) {
      flushChunk()
      if (!sectionTitles.has(currentSectionCode)) {
        sectionOrder.push(currentSectionCode)
        sectionTitles.set(currentSectionCode, currentSectionTitle)
      }
      activeChunk = { code: currentSectionCode, title: currentSectionTitle, lines: [line] }
      continue
    }

    if (activeChunk) activeChunk.lines.push(line)
  }
  flushChunk()

  const questions: SolvedQuestionUnified[] = []
  chunks.forEach((chunk, idx) => {
    const parsed = parseQuestionBlock(chunk.text, idx + 1, chunk.code, chunk.title)
    if (parsed) {
      questions.push(parsed)
      const list = sectionQuestions.get(chunk.code) ?? []
      list.push(parsed.number)
      sectionQuestions.set(chunk.code, list)
    }
  })

  questions.sort((a, b) => a.number - b.number)

  const sections =
    sectionOrder.length > 0
      ? sectionOrder
          .map((code) => {
            const nums = (sectionQuestions.get(code) ?? []).sort((a, b) => a - b)
            if (nums.length === 0) return null
            return {
              code,
              title: { en: sectionTitles.get(code) || `Section ${code}` },
              start: nums[0],
              end: nums[nums.length - 1],
              count: nums.length,
            }
          })
          .filter((s): s is NonNullable<typeof s> => Boolean(s))
      : [
          {
            code: "GS",
            title: { en: "General Studies" },
            start: questions[0]?.number ?? 1,
            end: questions[questions.length - 1]?.number ?? Math.max(1, questions.length),
            count: Math.max(1, questions.length),
          },
        ]

  const titleEn = overrides.title?.trim() || fm.title || "Untitled Solved Paper"
  const shortTitleEn = overrides.shortTitle?.trim() || fm.shortTitle || titleEn
  const slug = slugify(overrides.slug?.trim() || fm.slug || titleEn)
  const exam = (overrides.exam?.trim() || fm.exam || "bpsc").toLowerCase()
  const stage = (overrides.stage?.trim() || fm.stage || "PRELIMS").toUpperCase()
  const yearNum = Number(overrides.year ?? fm.year ?? new Date().getFullYear())
  const year =
    Number.isFinite(yearNum) && yearNum >= 1990 && yearNum <= 2100
      ? Math.floor(yearNum)
      : new Date().getFullYear()
  const contentVersionNum = Number(overrides.contentVersion ?? fm.contentVersion ?? 1)
  const contentVersion =
    Number.isInteger(contentVersionNum) && contentVersionNum >= 1 ? contentVersionNum : 1

  const shift = overrides.shift?.trim() || fm.shift
  const setCode = overrides.setCode?.trim() || fm.setCode
  const examDate = overrides.examDate?.trim() || fm.examDate
  const subtitle = overrides.subtitle?.trim() || fm.subtitle
  const totalMarks = parseOptionalNum(overrides.totalMarks ?? fm.totalMarks)
  const durationMinutes = parseOptionalNum(overrides.durationMinutes ?? fm.durationMinutes)
  const marksPerQuestion = parseOptionalNum(overrides.marksPerQuestion ?? fm.marksPerQuestion)
  const negativeMarks = parseOptionalNum(overrides.negativeMarks ?? fm.negativeMarks)

  // Mark languages as ["en", "hi"] only when every question has Hindi text + options.
  const allHaveHindi =
    questions.length > 0 &&
    questions.every(
      (q) => Boolean(q.question.hi) && q.options.every((o) => Boolean(o.text.hi))
    )

  return {
    schemaVersion: 1,
    meta: {
      slug: slug || `solved-paper-${year}`,
      exam,
      examName: { en: overrides.examName?.trim() || fm.examName || exam.toUpperCase() },
      stage,
      year,
      ...(examDate ? { examDate } : {}),
      ...(shift ? { shift } : {}),
      ...(setCode ? { setCode } : {}),
      title: { en: titleEn },
      shortTitle: { en: shortTitleEn },
      ...(subtitle ? { subtitle: { en: subtitle } } : {}),
      languages: allHaveHindi ? ["en", "hi"] : ["en"],
      ...(totalMarks !== undefined ? { totalMarks } : {}),
      ...(durationMinutes !== undefined ? { durationMinutes } : {}),
      ...(marksPerQuestion !== undefined ? { marksPerQuestion } : {}),
      ...(negativeMarks !== undefined ? { negativeMarks } : {}),
      sourceType: overrides.sourceType ?? normalizeSourceType(fm.sourceType),
      answerKeyStatus: overrides.answerKeyStatus ?? normalizeAnswerKeyStatus(fm.answerKeyStatus),
      contentVersion,
      status: "DRAFT",
    },
    sections,
    passages: [],
    questions,
  }
}
