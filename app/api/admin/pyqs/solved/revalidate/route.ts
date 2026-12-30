import { NextResponse } from "next/server"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { clearSolvedPaperCache } from "@/lib/pyqs/solved-paper-loader"
import { SOLVED_PAPERS_REGISTRY } from "@/lib/pyqs/solved-papers"

import { prisma } from "@/lib/prisma"
import { revalidateSolvedPaperRoutes } from "@/lib/pyqs/solved-r2-client"

/**
 * POST /api/admin/pyqs/solved/revalidate
 * Body: { slug?: string }
 *
 * Clears the in-memory solved-paper cache and triggers Next.js on-demand ISR
 * revalidation for one solved paper (or all registered + DB solved papers when omitted).
 * Used after updating a paper's gzipped JSON in Cloudflare R2 so fixes go live
 * immediately without redeploying Render.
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

    let slug: string | undefined
    try {
      const body = await req.json()
      if (body && typeof body.slug === "string" && body.slug.trim()) {
        slug = body.slug.trim().toLowerCase()
      }
    } catch {
      // Empty body revalidates all registered solved papers.
    }

    if (slug) {
      const regEntry = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === slug)
      const dbEntry = regEntry ? null : await prisma.solvedPaper.findUnique({ where: { slug }, select: { slug: true, exam: true } })
      if (!regEntry && !dbEntry) {
        return NextResponse.json({ error: "Unknown solved paper slug" }, { status: 404 })
      }
      const exam = regEntry?.examSlug || dbEntry?.exam || "bpsc"
      const revalidated = revalidateSolvedPaperRoutes(slug, exam)
      return NextResponse.json({ revalidated })
    }

    clearSolvedPaperCache()
    const paths = new Set<string>(["/pyqs", "/bpsc", "/sitemap.xml"])
    for (const e of SOLVED_PAPERS_REGISTRY) {
      for (const p of revalidateSolvedPaperRoutes(e.slug, e.examSlug)) paths.add(p)
    }
    const dbRows = await prisma.solvedPaper.findMany({ select: { slug: true, exam: true } }).catch(() => [])
    for (const r of dbRows) {
      for (const p of revalidateSolvedPaperRoutes(r.slug, r.exam)) paths.add(p)
    }
    return NextResponse.json({ revalidated: Array.from(paths) })
  } catch (error) {
    console.error("POST /api/admin/pyqs/solved/revalidate error:", error)
    return NextResponse.json({ error: "Failed to revalidate solved paper" }, { status: 500 })
  }
}
