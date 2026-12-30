import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUserContext } from "@/lib/auth/rbac"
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

function buildPreviewPayload(doc: SolvedPaperDocument, validation: ReturnType<typeof validateSolvedPaperDocument>) {
  const sampleQuestions = doc.questions.slice(0, 3).map((q) => ({
    number: q.number,
    title: q.title?.en || `Question ${q.number}`,
    question: q.question?.en || "",
    options: (q.options || []).map((o) => ({ letter: o.letter, text: o.text?.en || "" })),
    correctAnswers: q.correctAnswers || [],
    isDeleted: Boolean(q.isDeleted),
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
      title: doc.meta?.title?.en || "",
      shortTitle: doc.meta?.shortTitle?.en || "",
      subtitle: doc.meta?.subtitle?.en || "",
      sourceType: doc.meta?.sourceType || "OFFICIAL",
      answerKeyStatus: doc.meta?.answerKeyStatus || "PROVISIONAL",
      contentVersion: doc.meta?.contentVersion || 1,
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
        return NextResponse.json({ error: "Please attach a .json or .md solved paper file." }, { status: 400 })
      }
      if (file.size > MAX_SOLVED_FILE_BYTES) {
        return NextResponse.json({ error: "File exceeds maximum allowed size (20 MB)." }, { status: 413 })
      }

      fileName = file.name
      const lower = file.name.toLowerCase()
      const text = await file.text()

      if (lower.endsWith(".json")) {
        try {
          rawDoc = JSON.parse(text)
        } catch (parseErr) {
          return NextResponse.json(
            { error: `Invalid JSON: ${parseErr instanceof Error ? parseErr.message : String(parseErr)}` },
            { status: 400 }
          )
        }
      } else if (lower.endsWith(".md") || lower.endsWith(".markdown")) {
        const overrides: MarkdownMetaOverrides = {
          slug: typeof formData.get("slug") === "string" ? String(formData.get("slug")) : undefined,
          exam: typeof formData.get("exam") === "string" ? String(formData.get("exam")) : undefined,
          stage: typeof formData.get("stage") === "string" ? String(formData.get("stage")) : undefined,
          title: typeof formData.get("title") === "string" ? String(formData.get("title")) : undefined,
          shortTitle: typeof formData.get("shortTitle") === "string" ? String(formData.get("shortTitle")) : undefined,
          year: parseOptionalNumber(formData.get("year")),
          contentVersion: parseOptionalNumber(formData.get("contentVersion")),
        }
        rawDoc = parseSolvedPaperMarkdown(text, overrides)
      } else {
        return NextResponse.json(
          { error: "Unsupported file type. Upload a .json or .md solved paper file." },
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

    // Ensure brand-new paper is promoted to PUBLISHED when admin explicitly chose "Publish".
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
