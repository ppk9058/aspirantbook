import { z } from "zod"

/**
 * Unified multi-exam solved PYQ schema for BPSC, UPSC, SSC, Railway, and Bank exams.
 * Supports 4 or 5 options (A–E), sections, marks/negative marking, shared passages,
 * images, tables, flowSteps, listMatch, callouts, diagrams (with self-contained content),
 * probableMcq, relatedFactsSections, option labels, highPriorityRevision,
 * multiple/deleted answers, and separate English + Hindi fields.
 *
 * Question content lives exclusively in Cloudflare R2 as versioned gzipped JSON.
 */

export const OptionLetterSchema = z.enum(["A", "B", "C", "D", "E"])
export type UnifiedOptionLetter = z.infer<typeof OptionLetterSchema>

export const SupportedLangSchema = z.enum(["en", "hi"])
export type SupportedLang = z.infer<typeof SupportedLangSchema>

export const SolvedSourceTypeSchema = z.enum(["OFFICIAL", "MEMORY_BASED"])
export const SolvedAnswerKeyStatusSchema = z.enum(["FINAL", "PROVISIONAL", "UNOFFICIAL", "PENDING"])
export const SolvedPaperStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"])

export const SolvedCalloutTypeSchema = z.enum([
  "IMPORTANT FOR BPSC",
  "EXAM TRAP",
  "REMEMBER",
  "CURRENT AFFAIRS UPDATE",
  "FACT-CHECK / KEY QUALIFICATION",
  "DELETED BY BPSC",
])

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  hi: z.string().min(1).optional(),
})
export type LocalizedText = z.infer<typeof LocalizedTextSchema>

export const SolvedImageSchema = z.object({
  url: z.string().url().or(z.string().startsWith("/")),
  alt: LocalizedTextSchema,
  caption: LocalizedTextSchema.optional(),
})

export const SolvedTableLocalizedSchema = z.object({
  caption: LocalizedTextSchema.optional(),
  headers: z.array(LocalizedTextSchema).min(1),
  rows: z.array(z.array(LocalizedTextSchema)).min(1),
})

export const SolvedSectionLocalizedSchema = z.object({
  code: z.string().min(1),
  title: LocalizedTextSchema,
  start: z.number().int().positive(),
  end: z.number().int().positive(),
  count: z.number().int().positive(),
  marksPerQuestion: z.number().nonnegative().optional(),
  negativeMarks: z.number().nonnegative().optional(),
})

export const SolvedPassageSchema = z.object({
  id: z.string().min(1),
  title: LocalizedTextSchema.optional(),
  text: LocalizedTextSchema,
  images: z.array(SolvedImageSchema).optional(),
  tables: z.array(SolvedTableLocalizedSchema).optional(),
})

export const SolvedOptionLocalizedSchema = z.object({
  letter: OptionLetterSchema,
  text: LocalizedTextSchema,
})

export const SolvedListMatchSchema = z.object({
  list1Title: LocalizedTextSchema,
  list1Items: z.array(LocalizedTextSchema),
  list2Title: LocalizedTextSchema,
  list2Items: z.array(LocalizedTextSchema),
  promptAfter: LocalizedTextSchema.optional(),
})

export const SolvedCalloutSchema = z.object({
  type: SolvedCalloutTypeSchema,
  text: LocalizedTextSchema,
})

/**
 * Self-contained diagram definition.
 * Preserves actual diagram content (`markup` / `svg` / `imageUrl` / `textSummary`)
 * so diagrams never break when legacy TSX components or data files are removed.
 */
export const SolvedDiagramSchema = z.object({
  type: z.string().min(1).optional(),
  title: LocalizedTextSchema,
  caption: LocalizedTextSchema.optional(),
  svg: z.string().min(1).optional(),
  markup: z.string().min(1).optional(),
  imageUrl: z.string().url().or(z.string().startsWith("/")).optional(),
  textSummary: LocalizedTextSchema.optional(),
})

export const SolvedProbableMcqSchema = z.object({
  question: LocalizedTextSchema,
  options: z.array(SolvedOptionLocalizedSchema),
  correctLetter: OptionLetterSchema,
  explanation: LocalizedTextSchema,
})

export const SolvedContentBlockSchema = z.object({
  heading: LocalizedTextSchema.optional(),
  paragraphs: z.array(LocalizedTextSchema).optional(),
  bullets: z.array(LocalizedTextSchema).optional(),
  numbered: z.array(LocalizedTextSchema).optional(),
  formula: z.string().optional(),
  flowSteps: z.array(LocalizedTextSchema).optional(),
  tables: z.array(SolvedTableLocalizedSchema).optional(),
  images: z.array(SolvedImageSchema).optional(),
})

export const SolvedOptionNoteSchema = z.object({
  letter: z.string().min(1),
  label: LocalizedTextSchema.optional(),
  verdict: z.enum(["correct", "incorrect", "caution", "deleted"]),
  text: LocalizedTextSchema,
})

export const SolvedRevisionGroupSchema = z.object({
  group: LocalizedTextSchema,
  items: z.array(
    z.object({
      q: LocalizedTextSchema,
      a: LocalizedTextSchema,
    })
  ),
})

export const SolvedQuestionUnifiedSchema = z.object({
  number: z.number().int().positive(),
  sectionCode: z.string().min(1),
  section: LocalizedTextSchema.optional(),
  passageId: z.string().min(1).optional(),
  title: LocalizedTextSchema,
  question: LocalizedTextSchema,
  statements: z.array(LocalizedTextSchema).optional(),
  listMatch: SolvedListMatchSchema.optional(),
  images: z.array(SolvedImageSchema).optional(),
  tables: z.array(SolvedTableLocalizedSchema).optional(),
  options: z.array(SolvedOptionLocalizedSchema),
  /** One or more correct options; empty only when isDeleted is true. */
  correctAnswers: z.array(OptionLetterSchema),
  /** Exact display text from source (e.g. "(B) ..." or "DELETED"). */
  correctAnswerDisplay: LocalizedTextSchema.optional(),
  isDeleted: z.boolean().default(false),
  isMultipleCorrect: z.boolean().default(false),
  hasCaution: z.boolean().optional(),
  marks: z.number().nonnegative().optional(),
  negativeMarks: z.number().nonnegative().optional(),
  explanation: z.array(SolvedContentBlockSchema).default([]),
  optionNotes: z.array(SolvedOptionNoteSchema).default([]),
  optionAnalysisHeading: LocalizedTextSchema.optional(),
  relatedFactsSections: z.array(SolvedContentBlockSchema).optional(),
  callouts: z.array(SolvedCalloutSchema).optional(),
  diagram: SolvedDiagramSchema.optional(),
  probableMcq: SolvedProbableMcqSchema.optional(),
  cautionNote: LocalizedTextSchema.optional(),
  quickRevTopic: LocalizedTextSchema.optional(),
  quickRevNote: LocalizedTextSchema.optional(),
  subject: z.string().min(1).optional(),
  topic: z.string().min(1).optional(),
  subTopic: z.string().min(1).optional(),
})

export const SolvedPaperDocumentSchema = z.object({
  schemaVersion: z.literal(1).default(1),
  meta: z.object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
    exam: z.string().min(1),
    examName: LocalizedTextSchema.optional(),
    stage: z.string().min(1),
    year: z.number().int().min(1990).max(2100),
    examDate: z.string().optional(),
    shift: z.string().optional(),
    setCode: z.string().optional(),
    title: LocalizedTextSchema,
    shortTitle: LocalizedTextSchema,
    subtitle: LocalizedTextSchema.optional(),
    languages: z.array(SupportedLangSchema).min(1).default(["en"]),
    totalMarks: z.number().nonnegative().optional(),
    durationMinutes: z.number().int().positive().optional(),
    marksPerQuestion: z.number().nonnegative().optional(),
    negativeMarks: z.number().nonnegative().optional(),
    sourceType: SolvedSourceTypeSchema.default("OFFICIAL"),
    answerKeyStatus: SolvedAnswerKeyStatusSchema.default("PROVISIONAL"),
    contentVersion: z.number().int().positive().default(1),
    status: SolvedPaperStatusSchema.default("DRAFT"),
    /** Legacy metadata preserved for lossless migration. */
    totalTargetQuestions: z.number().int().positive().optional(),
    batchesLoaded: z.array(z.number().int().positive()).optional(),
    lastUpdated: z.string().optional(),
    footnotes: z.array(LocalizedTextSchema).optional(),
  }),
  sections: z.array(SolvedSectionLocalizedSchema).min(1),
  passages: z.array(SolvedPassageSchema).default([]),
  highPriorityRevision: z.array(SolvedRevisionGroupSchema).optional(),
  questions: z.array(SolvedQuestionUnifiedSchema).min(1),
})

export type SolvedPaperDocument = z.infer<typeof SolvedPaperDocumentSchema>
export type SolvedQuestionUnified = z.infer<typeof SolvedQuestionUnifiedSchema>
export type SolvedContentBlock = z.infer<typeof SolvedContentBlockSchema>
export type SolvedTableLocalized = z.infer<typeof SolvedTableLocalizedSchema>

export interface SolvedPaperValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
  missingHindiQuestions: number[]
  partialHindiQuestions: number[]
  stats: {
    questionCount: number
    deletedCount: number
    multipleCorrectCount: number
    optionCounts: Record<number, number>
    hasCompleteHindi: boolean
    hasPartialHindi: boolean
  }
}

/**
 * Versioned Cloudflare R2 object key per language.
 * Keeping `en` and `hi` as separate objects guarantees neither page ever ships both languages.
 */
export function buildVersionedSolvedPaperKey(
  slug: string,
  version: number,
  lang: SupportedLang
): string {
  const safeSlug = slug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "")
  const safeVersion = Math.max(1, Math.floor(version))
  return `pyq-solved/${safeSlug}/v${safeVersion}/${lang}.json.gz`
}

function hasHi(t?: LocalizedText | null): boolean {
  return Boolean(t?.hi && t.hi.trim().length > 0)
}

function blockHindiStats(block: SolvedContentBlock): { missing: boolean; anyPresent: boolean } {
  const checks: LocalizedText[] = []
  if (block.heading) checks.push(block.heading)
  if (block.paragraphs) checks.push(...block.paragraphs)
  if (block.bullets) checks.push(...block.bullets)
  if (block.numbered) checks.push(...block.numbered)
  if (block.flowSteps) checks.push(...block.flowSteps)
  if (block.tables) {
    for (const t of block.tables) {
      if (t.caption) checks.push(t.caption)
      checks.push(...t.headers)
      for (const row of t.rows) checks.push(...row)
    }
  }
  if (block.images) {
    for (const img of block.images) {
      checks.push(img.alt)
      if (img.caption) checks.push(img.caption)
    }
  }
  return {
    missing: checks.some((c) => !hasHi(c)),
    anyPresent: checks.some((c) => hasHi(c)),
  }
}

/**
 * Checks Hindi completeness for a single question.
 * A question is Hindi-complete ONLY if question, options, answer display text,
 * and every localized explanation/supporting field that exists in English also has Hindi.
 */
function inspectQuestionHindi(q: SolvedQuestionUnified): { complete: boolean; anyPresent: boolean } {
  const texts: LocalizedText[] = [q.title, q.question]
  if (q.section) texts.push(q.section)
  if (q.statements) texts.push(...q.statements)
  if (q.listMatch) {
    texts.push(q.listMatch.list1Title, ...q.listMatch.list1Items, q.listMatch.list2Title, ...q.listMatch.list2Items)
    if (q.listMatch.promptAfter) texts.push(q.listMatch.promptAfter)
  }
  for (const o of q.options) texts.push(o.text)
  if (q.correctAnswerDisplay) texts.push(q.correctAnswerDisplay)
  if (q.cautionNote) texts.push(q.cautionNote)
  if (q.optionAnalysisHeading) texts.push(q.optionAnalysisHeading)
  for (const n of q.optionNotes) {
    texts.push(n.text)
    if (n.label) texts.push(n.label)
  }
  if (q.callouts) {
    for (const c of q.callouts) texts.push(c.text)
  }
  if (q.diagram) {
    texts.push(q.diagram.title)
    if (q.diagram.caption) texts.push(q.diagram.caption)
    if (q.diagram.textSummary) texts.push(q.diagram.textSummary)
  }
  if (q.probableMcq) {
    texts.push(q.probableMcq.question, q.probableMcq.explanation)
    for (const o of q.probableMcq.options) texts.push(o.text)
  }
  if (q.quickRevTopic) texts.push(q.quickRevTopic)
  if (q.quickRevNote) texts.push(q.quickRevNote)
  if (q.tables) {
    for (const t of q.tables) {
      if (t.caption) texts.push(t.caption)
      texts.push(...t.headers)
      for (const row of t.rows) texts.push(...row)
    }
  }
  if (q.images) {
    for (const img of q.images) {
      texts.push(img.alt)
      if (img.caption) texts.push(img.caption)
    }
  }

  let missing = texts.some((t) => !hasHi(t))
  let anyPresent = texts.some((t) => hasHi(t))

  for (const block of [...q.explanation, ...(q.relatedFactsSections ?? [])]) {
    const s = blockHindiStats(block)
    if (s.missing) missing = true
    if (s.anyPresent) anyPresent = true
  }

  return { complete: !missing, anyPresent }
}

/**
 * Strict structural + business-rule validation for imported solved PYQ papers.
 * Rejects duplicate question numbers, missing/invalid options, bad answer keys,
 * and broken passage references. Flags missing/partial Hindi without auto-translating.
 */
export function validateSolvedPaperDocument(raw: unknown): SolvedPaperValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const missingHindiQuestions: number[] = []
  const partialHindiQuestions: number[] = []
  const optionCounts: Record<number, number> = {}
  let deletedCount = 0
  let multipleCorrectCount = 0

  const parsed = SolvedPaperDocumentSchema.safeParse(raw)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`${issue.path.join(".") || "root"}: ${issue.message}`)
    }
    return {
      valid: false,
      errors,
      warnings,
      missingHindiQuestions,
      partialHindiQuestions,
      stats: {
        questionCount: 0,
        deletedCount: 0,
        multipleCorrectCount: 0,
        optionCounts: {},
        hasCompleteHindi: false,
        hasPartialHindi: false,
      },
    }
  }

  const doc = parsed.data
  const seenNumbers = new Set<number>()
  const sectionCodes = new Set(doc.sections.map((s) => s.code))
  const passageIds = new Set(doc.passages.map((p) => p.id))

  for (const q of doc.questions) {
    if (seenNumbers.has(q.number)) {
      errors.push(`Q${q.number}: duplicate question number`)
    }
    seenNumbers.add(q.number)

    if (!sectionCodes.has(q.sectionCode)) {
      errors.push(`Q${q.number}: unknown sectionCode "${q.sectionCode}"`)
    }
    if (q.passageId && !passageIds.has(q.passageId)) {
      errors.push(`Q${q.number}: unknown passageId "${q.passageId}"`)
    }

    const optLen = q.options.length
    optionCounts[optLen] = (optionCounts[optLen] || 0) + 1
    const optLetters = new Set(q.options.map((o) => o.letter))

    if (optLetters.size !== optLen) {
      errors.push(`Q${q.number}: duplicate option letters`)
    }

    if (q.isDeleted) {
      deletedCount += 1
    } else {
      if (optLen !== 4 && optLen !== 5) {
        errors.push(`Q${q.number}: expected 4 or 5 options, got ${optLen}`)
      }
      if (q.correctAnswers.length === 0) {
        errors.push(`Q${q.number}: non-deleted question must have at least one correct answer`)
      }
      if (q.correctAnswers.length > 1) {
        multipleCorrectCount += 1
        if (!q.isMultipleCorrect) {
          warnings.push(`Q${q.number}: has multiple correct answers; set isMultipleCorrect=true`)
        }
      }
      for (const ans of q.correctAnswers) {
        if (!optLetters.has(ans)) {
          errors.push(`Q${q.number}: correct answer "${ans}" is not present in options [${Array.from(optLetters).join(", ")}]`)
        }
      }
    }

    // Track missing/partial Hindi without inventing or translating anything.
    const hi = inspectQuestionHindi(q)
    if (!hi.complete) {
      missingHindiQuestions.push(q.number)
      if (hi.anyPresent) {
        partialHindiQuestions.push(q.number)
      }
    }
  }

  const hasCompleteHindi = missingHindiQuestions.length === 0
  const hasPartialHindi = partialHindiQuestions.length > 0 || (missingHindiQuestions.length > 0 && missingHindiQuestions.length < doc.questions.length)

  if (hasPartialHindi) {
    warnings.push(
      `Partial Hindi detected — publishing ENGLISH ONLY (no Hindi R2 object, no "hi" in languages, no r2KeyHi). ` +
        `Missing/incomplete Hindi in ${missingHindiQuestions.length}/${doc.questions.length} question(s): ` +
        `Q${missingHindiQuestions.join(", Q")}`
    )
  } else if (missingHindiQuestions.length > 0) {
    warnings.push(
      `No complete Hindi content (${missingHindiQuestions.length}/${doc.questions.length} question(s) English-only). Publishing ENGLISH ONLY.`
    )
  }

  if (doc.meta.languages.includes("hi") && !hasCompleteHindi) {
    warnings.push(
      `meta.languages includes "hi" while ${missingHindiQuestions.length} question(s) lack complete Hindi. "hi" will be stripped on publish.`
    )
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    missingHindiQuestions,
    partialHindiQuestions,
    stats: {
      questionCount: doc.questions.length,
      deletedCount,
      multipleCorrectCount,
      optionCounts,
      hasCompleteHindi,
      hasPartialHindi,
    },
  }
}

/**
 * Project a bilingual SolvedPaperDocument down to a SINGLE language payload
 * so English and Hindi pages never ship both languages together.
 */
export function extractSingleLanguagePaper(
  doc: SolvedPaperDocument,
  lang: SupportedLang
) {
  const pick = (t?: LocalizedText | null): string => {
    if (!t) return ""
    return lang === "hi" ? (t.hi || t.en) : t.en
  }
  const pickOpt = (t?: LocalizedText | null): string | undefined => {
    if (!t) return undefined
    const v = lang === "hi" ? t.hi : t.en
    return v && v.trim() ? v : undefined
  }
  const pickTable = (t: SolvedTableLocalized) => ({
    ...(t.caption ? { caption: pick(t.caption) } : {}),
    headers: t.headers.map(pick),
    rows: t.rows.map((r) => r.map(pick)),
  })
  const pickBlock = (b: SolvedContentBlock) => ({
    ...(b.heading ? { heading: pick(b.heading) } : {}),
    ...(b.paragraphs ? { paragraphs: b.paragraphs.map(pick) } : {}),
    ...(b.bullets ? { bullets: b.bullets.map(pick) } : {}),
    ...(b.numbered ? { numbered: b.numbered.map(pick) } : {}),
    ...(b.formula ? { formula: b.formula } : {}),
    ...(b.flowSteps ? { flowSteps: b.flowSteps.map(pick) } : {}),
    ...(b.tables ? { tables: b.tables.map(pickTable) } : {}),
    ...(b.images
      ? {
          images: b.images.map((im) => ({
            url: im.url,
            alt: pick(im.alt),
            ...(im.caption ? { caption: pick(im.caption) } : {}),
          })),
        }
      : {}),
  })

  return {
    schemaVersion: 1 as const,
    lang,
    meta: {
      slug: doc.meta.slug,
      exam: doc.meta.exam,
      ...(doc.meta.examName ? { examName: pick(doc.meta.examName) } : {}),
      stage: doc.meta.stage,
      year: doc.meta.year,
      ...(doc.meta.examDate ? { examDate: doc.meta.examDate } : {}),
      ...(doc.meta.shift ? { shift: doc.meta.shift } : {}),
      ...(doc.meta.setCode ? { setCode: doc.meta.setCode } : {}),
      title: pick(doc.meta.title),
      shortTitle: pick(doc.meta.shortTitle),
      ...(doc.meta.subtitle ? { subtitle: pick(doc.meta.subtitle) } : {}),
      availableLanguages: lang === "hi" ? ["en", "hi"] : doc.meta.languages.includes("hi") ? ["en"] : doc.meta.languages,
      ...(doc.meta.totalMarks !== undefined ? { totalMarks: doc.meta.totalMarks } : {}),
      ...(doc.meta.durationMinutes !== undefined ? { durationMinutes: doc.meta.durationMinutes } : {}),
      ...(doc.meta.marksPerQuestion !== undefined ? { marksPerQuestion: doc.meta.marksPerQuestion } : {}),
      ...(doc.meta.negativeMarks !== undefined ? { negativeMarks: doc.meta.negativeMarks } : {}),
      sourceType: doc.meta.sourceType,
      answerKeyStatus: doc.meta.answerKeyStatus,
      contentVersion: doc.meta.contentVersion,
      status: doc.meta.status,
      ...(doc.meta.totalTargetQuestions !== undefined ? { totalTargetQuestions: doc.meta.totalTargetQuestions } : {}),
      ...(doc.meta.batchesLoaded ? { batchesLoaded: doc.meta.batchesLoaded } : {}),
      ...(doc.meta.lastUpdated ? { lastUpdated: doc.meta.lastUpdated } : {}),
      ...(doc.meta.footnotes ? { footnotes: doc.meta.footnotes.map(pick) } : {}),
    },
    sections: doc.sections.map((s) => ({
      code: s.code,
      title: pick(s.title),
      start: s.start,
      end: s.end,
      count: s.count,
      ...(s.marksPerQuestion !== undefined ? { marksPerQuestion: s.marksPerQuestion } : {}),
      ...(s.negativeMarks !== undefined ? { negativeMarks: s.negativeMarks } : {}),
    })),
    passages: doc.passages.map((p) => ({
      id: p.id,
      ...(p.title ? { title: pick(p.title) } : {}),
      text: pick(p.text),
      ...(p.images ? { images: p.images.map((im) => ({ url: im.url, alt: pick(im.alt), ...(im.caption ? { caption: pick(im.caption) } : {}) })) } : {}),
      ...(p.tables ? { tables: p.tables.map(pickTable) } : {}),
    })),
    ...(doc.highPriorityRevision
      ? {
          highPriorityRevision: doc.highPriorityRevision.map((g) => ({
            group: pick(g.group),
            items: g.items.map((it) => ({ q: pick(it.q), a: pick(it.a) })),
          })),
        }
      : {}),
    questions: doc.questions.map((q) => ({
      number: q.number,
      sectionCode: q.sectionCode,
      ...(q.section ? { section: pick(q.section) } : {}),
      ...(q.passageId ? { passageId: q.passageId } : {}),
      title: pick(q.title),
      question: pick(q.question),
      ...(q.statements ? { statements: q.statements.map(pick) } : {}),
      ...(q.listMatch
        ? {
            listMatch: {
              list1Title: pick(q.listMatch.list1Title),
              list1Items: q.listMatch.list1Items.map(pick),
              list2Title: pick(q.listMatch.list2Title),
              list2Items: q.listMatch.list2Items.map(pick),
              ...(q.listMatch.promptAfter ? { promptAfter: pick(q.listMatch.promptAfter) } : {}),
            },
          }
        : {}),
      ...(q.images ? { images: q.images.map((im) => ({ url: im.url, alt: pick(im.alt), ...(im.caption ? { caption: pick(im.caption) } : {}) })) } : {}),
      ...(q.tables ? { tables: q.tables.map(pickTable) } : {}),
      options: q.options.map((o) => ({ letter: o.letter, text: pick(o.text) })),
      correctAnswers: q.correctAnswers,
      ...(q.correctAnswerDisplay ? { correctAnswerDisplay: pick(q.correctAnswerDisplay) } : {}),
      isDeleted: q.isDeleted,
      isMultipleCorrect: q.isMultipleCorrect,
      ...(q.hasCaution !== undefined ? { hasCaution: q.hasCaution } : {}),
      ...(q.marks !== undefined ? { marks: q.marks } : {}),
      ...(q.negativeMarks !== undefined ? { negativeMarks: q.negativeMarks } : {}),
      explanation: q.explanation.map(pickBlock),
      optionNotes: q.optionNotes.map((n) => ({
        letter: n.letter,
        ...(n.label ? { label: pick(n.label) } : {}),
        verdict: n.verdict,
        text: pick(n.text),
      })),
      ...(q.optionAnalysisHeading ? { optionAnalysisHeading: pick(q.optionAnalysisHeading) } : {}),
      ...(q.relatedFactsSections ? { relatedFactsSections: q.relatedFactsSections.map(pickBlock) } : {}),
      ...(q.callouts ? { callouts: q.callouts.map((c) => ({ type: c.type, text: pick(c.text) })) } : {}),
      ...(q.diagram
        ? {
            diagram: {
              ...(q.diagram.type ? { type: q.diagram.type } : {}),
              title: pick(q.diagram.title),
              ...(q.diagram.caption ? { caption: pick(q.diagram.caption) } : {}),
              ...(q.diagram.svg ? { svg: q.diagram.svg } : {}),
              ...(q.diagram.markup ? { markup: q.diagram.markup } : {}),
              ...(q.diagram.imageUrl ? { imageUrl: q.diagram.imageUrl } : {}),
              ...(q.diagram.textSummary ? { textSummary: pick(q.diagram.textSummary) } : {}),
            },
          }
        : {}),
      ...(q.probableMcq
        ? {
            probableMcq: {
              question: pick(q.probableMcq.question),
              options: q.probableMcq.options.map((o) => ({ letter: o.letter, text: pick(o.text) })),
              correctLetter: q.probableMcq.correctLetter,
              explanation: pick(q.probableMcq.explanation),
            },
          }
        : {}),
      ...(q.cautionNote && pickOpt(q.cautionNote) ? { cautionNote: pickOpt(q.cautionNote) } : {}),
      ...(q.quickRevTopic && pickOpt(q.quickRevTopic) ? { quickRevTopic: pickOpt(q.quickRevTopic) } : {}),
      ...(q.quickRevNote && pickOpt(q.quickRevNote) ? { quickRevNote: pickOpt(q.quickRevNote) } : {}),
      ...(q.subject ? { subject: q.subject } : {}),
      ...(q.topic ? { topic: q.topic } : {}),
      ...(q.subTopic ? { subTopic: q.subTopic } : {}),
    })),
  }
}
