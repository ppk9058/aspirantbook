import { gzipSync } from "node:zlib"
import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { parseSolvedPaperMarkdown, type MarkdownMetaInput } from "@/lib/pyqs/solved-markdown"
import { buildDocumentFromTabularRows, parseCsvRows } from "@/lib/pyqs/solved-csv"
import { extractSingleLanguagePaper, validateSolvedPaperDocument } from "@/lib/pyqs/solved-schema"

export async function POST(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden — Admin access required" }, { status: 403 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const rawMeta = formData.get("meta") as string | null

    if (!file) {
      return NextResponse.json({ error: "Please upload a .md, .json, or .csv file." }, { status: 400 })
    }

    const fileName = (file.name || "").toLowerCase()
    const content = await file.text()
    let parsedMeta: Partial<MarkdownMetaInput> = {}
    if (rawMeta) {
      try {
        parsedMeta = JSON.parse(rawMeta) as Partial<MarkdownMetaInput>
      } catch {
        return NextResponse.json({ error: "Invalid metadata JSON." }, { status: 400 })
      }
    }

    let doc: any
    const parseErrors: string[] = []
    const parseWarnings: string[] = []
    let latexConvertedCount = 0
    let tablesParsedCount = 0

    if (fileName.endsWith(".md") || fileName.endsWith(".markdown")) {
      if (!parsedMeta.slug || !parsedMeta.exam || !parsedMeta.title || !parsedMeta.year) {
        return NextResponse.json(
          { error: "For Markdown uploads, Slug, Exam, Year, and Title are required." },
          { status: 400 }
        )
      }
      const res = parseSolvedPaperMarkdown(content, parsedMeta as MarkdownMetaInput)
      doc = res.document
      parseErrors.push(...res.parseErrors)
      parseWarnings.push(...res.parseWarnings)
      latexConvertedCount = res.latexConvertedCount
      tablesParsedCount = res.tablesParsedCount
    } else if (fileName.endsWith(".json")) {
      try {
        doc = JSON.parse(content)
      } catch {
        return NextResponse.json({ error: "Uploaded .json file is not valid JSON." }, { status: 400 })
      }
      // Allow form metadata overrides when provided
      if (doc && typeof doc === "object" && doc.meta) {
        if (parsedMeta.slug) doc.meta.slug = parsedMeta.slug.trim().toLowerCase()
        if (parsedMeta.exam) doc.meta.exam = parsedMeta.exam.trim().toLowerCase()
        if (parsedMeta.stage) doc.meta.stage = parsedMeta.stage.trim().toUpperCase()
        if (parsedMeta.year) doc.meta.year = Number(parsedMeta.year)
        if (parsedMeta.examDate) doc.meta.examDate = parsedMeta.examDate.trim()
        if (parsedMeta.setCode) doc.meta.setCode = parsedMeta.setCode.trim()
        if (parsedMeta.title) doc.meta.title = { ...(doc.meta.title || {}), en: parsedMeta.title.trim() }
        if (parsedMeta.shortTitle) doc.meta.shortTitle = { ...(doc.meta.shortTitle || {}), en: parsedMeta.shortTitle.trim() }
        if (parsedMeta.sourceType) doc.meta.sourceType = parsedMeta.sourceType
        if (parsedMeta.answerKeyStatus) doc.meta.answerKeyStatus = parsedMeta.answerKeyStatus
      }
    } else if (fileName.endsWith(".csv")) {
      if (!parsedMeta.slug || !parsedMeta.exam || !parsedMeta.title || !parsedMeta.year) {
        return NextResponse.json(
          { error: "For CSV uploads, Slug, Exam, Year, and Title are required." },
          { status: 400 }
        )
      }
      const rows = parseCsvRows(content)
      if (rows.length === 0) {
        return NextResponse.json(
          { error: "CSV file has no data rows. Include a header row and at least one question row." },
          { status: 400 }
        )
      }
      doc = buildDocumentFromTabularRows(rows, {
        slug: parsedMeta.slug.trim().toLowerCase(),
        exam: parsedMeta.exam.trim().toLowerCase(),
        stage: (parsedMeta.stage || "PRELIMS").trim().toUpperCase(),
        year: Number(parsedMeta.year),
        title: parsedMeta.title.trim(),
        shortTitle: parsedMeta.shortTitle?.trim() || parsedMeta.title.trim(),
        shift: parsedMeta.shift?.trim() || undefined,
        version: 1,
        sourceType: parsedMeta.sourceType || "OFFICIAL",
        answerKeyStatus: parsedMeta.answerKeyStatus || "PROVISIONAL",
      })
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Upload a .md, .json, or .csv file." },
        { status: 400 }
      )
    }

    const validation = validateSolvedPaperDocument(doc)
    const allErrors = [...parseErrors, ...validation.errors]
    const allWarnings = [...parseWarnings, ...validation.warnings]

    const examSlug = (doc?.meta?.exam || parsedMeta?.exam || "").toString().trim().toLowerCase()
    const unknownTaxonomyQuestions: Array<{ number: number; message: string }> = []
    if (doc && Array.isArray(doc.questions) && examSlug) {
      const { validateQuestionTaxonomy } = await import("@/lib/pyqs/taxonomy")
      for (const q of doc.questions) {
        const res = validateQuestionTaxonomy(examSlug, q)
        if (!res.valid && res.message) {
          unknownTaxonomyQuestions.push({ number: q.number, message: res.message })
        }
      }
      if (unknownTaxonomyQuestions.length > 0) {
        const previewList = unknownTaxonomyQuestions
          .slice(0, 8)
          .map((u) => `Q${u.number} (${u.message})`)
          .join("; ")
        const extra =
          unknownTaxonomyQuestions.length > 8
            ? ` +${unknownTaxonomyQuestions.length - 8} more`
            : ""
        allWarnings.push(
          `Unknown category on ${unknownTaxonomyQuestions.length} question(s): ${previewList}${extra}`
        )
      }
    }

    let rawKb = 0
    let gzipKb = 0
    let sampleQuestions: Array<{
      number: number
      question: string
      options: Array<{ letter: string; text: string }>
      answer: string
      explanationPreview: string
      subject?: string
      topic?: string
      subTopic?: string
      taxonomyWarning?: string
    }> = []

    if (doc && Array.isArray(doc.questions) && doc.questions.length > 0) {
      try {
        const single = extractSingleLanguagePaper(doc, "en")
        const rawBuf = Buffer.from(JSON.stringify(single), "utf-8")
        const gzBuf = gzipSync(rawBuf, { level: 9 })
        rawKb = Math.round((rawBuf.byteLength / 1024) * 10) / 10
        gzipKb = Math.round((gzBuf.byteLength / 1024) * 10) / 10
        const { validateQuestionTaxonomy } = await import("@/lib/pyqs/taxonomy")
        sampleQuestions = single.questions.slice(0, 5).map((q) => {
          const subject = (q as any).subject as string | undefined
          const topic = (q as any).topic as string | undefined
          const subTopic = (q as any).subTopic as string | undefined
          const taxCheck: { valid: boolean; message?: string } = examSlug
            ? validateQuestionTaxonomy(examSlug, { subject, topic, subTopic })
            : { valid: true }
          return {
            number: q.number,
            question: q.question,
            options: q.options.map((o) => ({ letter: o.letter, text: o.text })),
            answer: q.isDeleted ? "DELETED" : q.correctAnswerDisplay || q.correctAnswers.join(", "),
            explanationPreview:
              q.explanation?.[0]?.paragraphs?.[0] ||
              q.explanation?.[0]?.bullets?.[0] ||
              "",
            ...(subject ? { subject } : {}),
            ...(topic ? { topic } : {}),
            ...(subTopic ? { subTopic } : {}),
            ...(!taxCheck.valid && taxCheck.message ? { taxonomyWarning: taxCheck.message } : {}),
          }
        })
      } catch {
        // Preview best-effort when validation errors exist
      }
    }

    return NextResponse.json({
      valid: allErrors.length === 0,
      fileType: fileName.endsWith(".json") ? "json" : fileName.endsWith(".csv") ? "csv" : "md",
      errors: allErrors,
      warnings: allWarnings,
      stats: {
        ...validation.stats,
        latexConvertedCount,
        tablesParsedCount,
        rawKb,
        gzipKb,
      },
      sampleQuestions,
      meta: doc?.meta || null,
    })
  } catch (err) {
    console.error("[admin/solved-papers/preview] POST failed:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Preview failed" },
      { status: 500 }
    )
  }
}
