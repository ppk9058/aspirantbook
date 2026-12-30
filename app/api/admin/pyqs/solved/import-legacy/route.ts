import { NextResponse } from "next/server"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import {
  convertLegacyBpscPaperToDocument,
  LEGACY_BPSC_SLUGS,
} from "@/lib/pyqs/solved-legacy-convert"
import { publishSolvedPaper } from "@/lib/pyqs/solved-publish"
import {
  createSolvedDbClientFromPrisma,
  createSolvedR2ClientFromAppS3,
  revalidateSolvedPaperRoutes,
} from "@/lib/pyqs/solved-r2-client"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export interface LegacyImportItemResult {
  slug: string
  status: "ok" | "error"
  action?: string
  dbStatus?: string
  questionCount?: number
  uploadedKeys?: string[]
  reusedVerifiedKeys?: string[]
  error?: string
}

/**
 * POST /api/admin/pyqs/solved/import-legacy
 * One-click import of the 5 existing legacy BPSC Prelims papers (67th–71st)
 * into Cloudflare R2 + SolvedPaper Postgres metadata.
 * Never modifies source data files in data/pyq-solved/.
 */
export async function POST(req: Request) {
  try {
    const user = await getCurrentUserContext()
    if (!user.isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin required" }, { status: 403 })
    }

    let publishNow = true
    try {
      const body = await req.json()
      if (typeof body?.publish === "boolean") publishNow = body.publish
    } catch {
      // Empty body defaults to publishNow = true so imported 67th-71st stay live.
    }

    const r2 = createSolvedR2ClientFromAppS3()
    const db = createSolvedDbClientFromPrisma()
    const results: LegacyImportItemResult[] = []

    for (const slug of LEGACY_BPSC_SLUGS) {
      try {
        const doc = await convertLegacyBpscPaperToDocument(slug)
        const res = await publishSolvedPaper({
          document: doc,
          r2,
          db,
          apply: true,
          publish: publishNow,
          confirm: async () => true,
        })

        let record = res.record
        if (publishNow && record && record.status !== "PUBLISHED") {
          record = await db.update(slug, { status: "PUBLISHED" })
        }

        if (record?.status === "PUBLISHED") {
          revalidateSolvedPaperRoutes(slug, record.exam)
        }

        results.push({
          slug,
          status: "ok",
          action: res.summary.action,
          dbStatus: record?.status,
          questionCount: doc.questions.length,
          uploadedKeys: res.uploadedKeys,
          reusedVerifiedKeys: res.reusedVerifiedKeys,
        })
      } catch (err) {
        results.push({
          slug,
          status: "error",
          error: err instanceof Error ? err.message : String(err),
        })
      }
    }

    const failed = results.filter((r) => r.status === "error")
    return NextResponse.json(
      {
        success: failed.length === 0,
        importedCount: results.length - failed.length,
        totalCount: results.length,
        results,
      },
      { status: failed.length === 0 ? 200 : 207 }
    )
  } catch (err) {
    console.error("POST /api/admin/pyqs/solved/import-legacy error:", err)
    const msg = err instanceof Error ? err.message : "Failed to import legacy solved papers"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
