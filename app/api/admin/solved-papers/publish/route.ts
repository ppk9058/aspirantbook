import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { parseSolvedPaperMarkdown, type MarkdownMetaInput } from "@/lib/pyqs/solved-markdown"
import { buildDocumentFromTabularRows, parseCsvRows } from "@/lib/pyqs/solved-csv"
import {
  BootstrapGateError,
  publishSolvedPaperFromDocument,
} from "@/lib/pyqs/solved-admin-service"

export async function POST(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden — Admin access required" }, { status: 403 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const rawMeta = formData.get("meta") as string | null
    const publishStatusRaw = String(formData.get("status") || "PUBLISHED").toUpperCase()
    const publishStatus: "PUBLISHED" | "DRAFT" =
      publishStatusRaw === "DRAFT" ? "DRAFT" : "PUBLISHED"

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
    if (fileName.endsWith(".md") || fileName.endsWith(".markdown")) {
      if (!parsedMeta.slug || !parsedMeta.exam || !parsedMeta.title || !parsedMeta.year) {
        return NextResponse.json(
          { error: "For Markdown uploads, Slug, Exam, Year, and Title are required." },
          { status: 400 }
        )
      }
      const parsed = parseSolvedPaperMarkdown(content, parsedMeta as MarkdownMetaInput)
      if (parsed.parseErrors.length > 0) {
        return NextResponse.json(
          { error: "Markdown parse failed.", errors: parsed.parseErrors },
          { status: 400 }
        )
      }
      doc = parsed.document
    } else if (fileName.endsWith(".json")) {
      try {
        doc = JSON.parse(content)
      } catch {
        return NextResponse.json({ error: "Uploaded .json file is not valid JSON." }, { status: 400 })
      }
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

    const rawOverrides = formData.get("categoryOverrides") as string | null
    if (rawOverrides && doc && Array.isArray(doc.questions)) {
      let overrides: Record<string, { subject?: string; topic?: string; subTopic?: string }> = {}
      try {
        overrides = JSON.parse(rawOverrides)
      } catch {
        return NextResponse.json({ error: "Invalid categoryOverrides JSON." }, { status: 400 })
      }
      const { applyCategoryOverrides } = await import("@/lib/pyqs/solved-category-overrides")
      doc.questions = applyCategoryOverrides(doc.questions, overrides)
    }

    const result = await publishSolvedPaperFromDocument(doc, { status: publishStatus })
    const { clearExamSolvedIndexCache } = await import("@/lib/pyqs/subject-index")
    clearExamSolvedIndexCache(result.exam)

    // Revalidate all public surfaces so published papers show up with zero redeploy
    revalidatePath("/pyqs")
    revalidatePath(`/pyqs/${result.exam}`)
    revalidatePath(`/pyqs/${result.slug}`)
    revalidatePath(`/pyqs/${result.slug}/hi`)
    revalidatePath(`/pyqs/${result.exam}/subject/[subject]`, "page")
    revalidatePath(`/pyqs/${result.exam}/subject/[subject]/[topic]`, "page")
    revalidatePath("/pyqs/[examId]/subject/[subject]", "page")
    revalidatePath("/pyqs/[examId]/subject/[subject]/[topic]", "page")
    revalidatePath("/bpsc")
    revalidatePath("/sitemap.xml")

    return NextResponse.json({ ok: true, result })
  } catch (err) {
    if (err instanceof BootstrapGateError) {
      return NextResponse.json(
        { error: err.message, missingSlugs: err.missingSlugs, code: "BOOTSTRAP_REQUIRED" },
        { status: 409 }
      )
    }
    console.error("[admin/solved-papers/publish] POST failed:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Publish failed" },
      { status: 500 }
    )
  }
}
