import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { buildDocumentFromTabularRows, parseCsvRows } from "@/lib/pyqs/solved-csv"
import { isSolvedPaperTableMissingError } from "@/lib/pyqs/solved-metadata"
import { parseSolvedPaperMarkdown, type MarkdownMetaOverrides } from "@/lib/pyqs/solved-markdown"
import { publishSolvedPaper } from "@/lib/pyqs/solved-publish"
import {
  createSolvedDbClientFromPrisma,
  createSolvedR2ClientFromAppS3,
  revalidateSolvedPaperRoutes,
} from "@/lib/pyqs/solved-r2-client"
import { validateSolvedPaperDocument, type SolvedPaperDocument } from "@/lib/pyqs/solved-schema"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const MAX_SOLVED_FILE_BYTES = 20 * 1024 * 1024 // 20 MB

function parseOptionalNumber(val: FormDataEntryValue | null): number | undefined {
  if (typeof val !== "string" || !val.trim()) return undefined
  const n = Number(val)
  return Number.isFinite(n) ? n : undefined
}

function parseOptionalString(val: FormDataEntryValue | null): string | undefined {
  return typeof val === "string" && val.trim() ? val.trim() : undefined
}

function readMetaOverridesFromForm(formData: FormData): MarkdownMetaOverrides {
  const sourceTypeRaw = parseOptionalString(formData.get("sourceType"))?.toUpperCase()
  const keyStatusRaw = parseOptionalString(formData.get("answerKeyStatus"))?.toUpperCase()
  return {
    slug: parseOptionalString(formData.get("slug")),
    exam: parseOptionalString(formData.get("exam")),
    stage: parseOptionalString(formData.get("stage")),
    title: parseOptionalString(formData.get("title")),
    shortTitle: parseOptionalString(formData.get("shortTitle")),
    shift: parseOptionalString(formData.get("shift")),
    year: parseOptionalNumber(formData.get("year")),
    contentVersion: parseOptionalNumber(formData.get("contentVersion")),
    sourceType: sourceTypeRaw === "MEMORY_BASED" ? "MEMORY_BASED" : sourceTypeRaw === "OFFICIAL" ? "OFFICIAL" : undefined,
    answerKeyStatus:
      keyStatusRaw === "FINAL" || keyStatusRaw === "PROVISIONAL" || keyStatusRaw === "UNOFFICIAL" || keyStatusRaw === "PENDING"
        ? keyStatusRaw
        : undefined,
  }
}

function applyOverridesToJsonDoc(doc: any, overrides: MarkdownMetaOverrides) {
  if (!doc || typeof doc !== "object") return doc
  const meta = { ...(doc.meta || {}) }
  if (overrides.slug) meta.slug = overrides.slug.toLowerCase()
  if (overrides.exam) meta.exam = overrides.exam.toLowerCase()
  if (overrides.stage) meta.stage = overrides.stage.toUpperCase()
  if (overrides.year) meta.year = overrides.year
  if (overrides.shift) meta.shift = overrides.shift
  if (overrides.title) meta.title = { ...(meta.title || {}), en: overrides.title }
  if (overrides.shortTitle) meta.shortTitle = { ...(meta.shortTitle || {}), en: overrides.shortTitle }
  if (overrides.sourceType) meta.sourceType = overrides.sourceType
  if (overrides.answerKeyStatus) meta.answerKeyStatus = overrides.answerKeyStatus
  if (overrides.contentVersion) meta.contentVersion = overrides.contentVersion
  return { ...doc, meta }
}

function buildPreviewPayload(doc: SolvedPaperDocument, validation: ReturnType<typeof validateSolvedPaperDocument>) {
  const sampleQuestions = (doc.questions || []).slice(0, 3).map((q) => ({
    number: q.number,
    title: q.title?.en || `Question ${q.number}`,
    question: q.question?.en || "",
    options: (q.options || []).map((o) => ({ letter: o.letter, text: o.text?.en || "" })),
    correctAnswers: q.correctAnswers || [],
    isDeleted: Boolean(q.isDeleted),
    hasImage: Boolean(q.images?.length || q.explanation?.some((b) => b.images?.length)),
    hasFormula: Boolean(q.explanation?.some((b) => b.formula)),
    explanationPreview:
      q.explanation?.[0]?.paragraphs?.[0]?.en?.slice(0, 220) ||
      q.explanation?.[0]?.bullets?.[0]?.en?.slice(0, 220) ||
      "",
  }))

  return {
    meta: {
      slug: doc.meta?.slug || "",
      exam: doc.meta?.exam || "",
      stage: doc.meta?.stage || "",
      year: doc.meta?.year || 0,
      shift: doc.meta?.shift || "",
      title: doc.meta?.title?.en || "",
      shortTitle: doc.meta?.shortTitle?.en || "",
      subtitle: doc.meta?.subtitle?.en || "",
      sourceType: doc.meta?.sourceType || "OFFICIAL",
      answerKeyStatus: doc.meta?.answerKeyStatus || "PROVISIONAL",
      contentVersion: doc.meta?.contentVersion || 1,
      sectionsCount: Array.isArray(doc.sections) ? doc.sections.length : 0,
    },
    validation: {
      valid: validation.valid,
      errors: validation.errors.slice(0, 50),
      warnings: validation.warnings.slice(0, 50),
      stats: validation.stats,
      missingHindiQuestions: validation.missingHindiQuestions.slice(0, 50),
    },
    sampleQuestions,
  }
}

export async function GET() {
  try {
    const user = await getCurrentUserContext()
    if (!user.isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin required" }, { status: 403 })
    }

    const rows = await prisma.solvedPaper.findMany({
      orderBy: [{ year: "desc" }, { updatedAt: "desc" }],
    })
    return NextResponse.json({ papers: rows, tableMissing: false })
  } catch (err) {
    if (isSolvedPaperTableMissingError(err)) {
      return NextResponse.json({
        papers: [],
        tableMissing: true,
        warning: "SolvedPaper table is not migrated yet.",
      })
    }
    console.error("GET /api/admin/pyqs/solved error:", err)
    return NextResponse.json({ error: "Failed to load solved papers" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUserContext()
    if (!user.isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin required" }, { status: 403 })
    }

    const contentType = req.headers.get("content-type") || ""
    let rawDoc: unknown
    let action: "preview" | "draft" | "publish" = "preview"
    let fileName = "upload.json"

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData()
      const file = formData.get("file") as File | null
      const actionRaw = String(formData.get("action") || "preview").toLowerCase()
      if (actionRaw === "draft" || actionRaw === "publish") action = actionRaw

      if (!file) {
        return NextResponse.json(
          { error: "Please attach a .md, .json, or .csv solved paper file." },
          { status: 400 }
        )
      }
      if (file.size > MAX_SOLVED_FILE_BYTES) {
        return NextResponse.json({ error: "File exceeds maximum allowed size (20 MB)." }, { status: 413 })
      }

      fileName = file.name
      const lower = file.name.toLowerCase()
      const text = await file.text()
      const overrides = readMetaOverridesFromForm(formData)

      if (lower.endsWith(".json")) {
        try {
          rawDoc = applyOverridesToJsonDoc(JSON.parse(text), overrides)
        } catch (parseErr) {
          return NextResponse.json(
            { error: `Invalid JSON: ${parseErr instanceof Error ? parseErr.message : String(parseErr)}` },
            { status: 400 }
          )
        }
      } else if (lower.endsWith(".md") || lower.endsWith(".markdown")) {
        rawDoc = parseSolvedPaperMarkdown(text, overrides)
      } else if (lower.endsWith(".csv")) {
        const rows = parseCsvRows(text)
        const title = overrides.title || file.name.replace(/\.csv$/i, "").replace(/[-_]+/g, " ").trim()
        const slug =
          overrides.slug ||
          title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
        rawDoc = buildDocumentFromTabularRows(rows, {
          slug: slug || `solved-paper-${overrides.year || new Date().getFullYear()}`,
          exam: overrides.exam || "bpsc",
          stage: overrides.stage || "PRELIMS",
          year: overrides.year || new Date().getFullYear(),
          title: title || "Untitled Solved Paper",
          shortTitle: overrides.shortTitle,
          shift: overrides.shift,
          version: overrides.contentVersion || 1,
          sourceType: overrides.sourceType || "OFFICIAL",
          answerKeyStatus: overrides.answerKeyStatus || "PROVISIONAL",
        })
      } else {
        return NextResponse.json(
          { error: "Unsupported file type. Upload a .md, .json, or Excel .csv solved paper file." },
          { status: 400 }
        )
      }
    } else {
      const body = await req.json()
      const actionRaw = String(body?.action || "preview").toLowerCase()
      if (actionRaw === "draft" || actionRaw === "publish") action = actionRaw
      if (typeof body?.markdown === "string") {
        rawDoc = parseSolvedPaperMarkdown(body.markdown, body.meta || {})
        fileName = "paper.md"
      } else if (typeof body?.csv === "string") {
        const meta = body.meta || {}
        rawDoc = buildDocumentFromTabularRows(parseCsvRows(body.csv), {
          slug: meta.slug || "solved-paper",
          exam: meta.exam || "bpsc",
          stage: meta.stage || "PRELIMS",
          year: Number(meta.year) || new Date().getFullYear(),
          title: meta.title || "Untitled Solved Paper",
          shortTitle: meta.shortTitle,
          shift: meta.shift,
          version: Number(meta.contentVersion) || 1,
          sourceType: meta.sourceType === "MEMORY_BASED" ? "MEMORY_BASED" : "OFFICIAL",
          answerKeyStatus: meta.answerKeyStatus || "PROVISIONAL",
        })
        fileName = "paper.csv"
      } else {
        rawDoc = body?.document ?? body
      }
    }

    const validation = validateSolvedPaperDocument(rawDoc)
    const doc = (rawDoc && typeof rawDoc === "object" ? rawDoc : { meta: {}, questions: [] }) as SolvedPaperDocument
    const preview = buildPreviewPayload(doc, validation)

    if (action === "preview") {
      return NextResponse.json({
        success: validation.valid,
        mode: "preview",
        fileName,
        preview,
      })
    }

    if (!validation.valid) {
      return NextResponse.json(
        {
          error: `Validation failed (${validation.errors.length} error(s)). Fix errors before saving.`,
          preview,
        },
        { status: 400 }
      )
    }

    const r2 = createSolvedR2ClientFromAppS3()
    const db = createSolvedDbClientFromPrisma()
    const publishNow = action === "publish"

    const result = await publishSolvedPaper({
      document: doc,
      r2,
      db,
      apply: true,
      publish: publishNow,
      confirm: async () => true,
    })

    let finalRecord = result.record
    if (publishNow && finalRecord && finalRecord.status !== "PUBLISHED") {
      finalRecord = await db.update(finalRecord.slug, { status: "PUBLISHED" })
    }

    const revalidatedPaths =
      finalRecord?.status === "PUBLISHED"
        ? revalidateSolvedPaperRoutes(finalRecord.slug, finalRecord.exam)
        : []

    return NextResponse.json({
      success: true,
      mode: action,
      fileName,
      preview,
      summary: result.summary,
      uploadedKeys: result.uploadedKeys,
      reusedVerifiedKeys: result.reusedVerifiedKeys,
      record: finalRecord,
      revalidatedPaths,
    })
  } catch (err) {
    console.error("POST /api/admin/pyqs/solved error:", err)
    const msg = err instanceof Error ? err.message : "Failed to process solved paper"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
