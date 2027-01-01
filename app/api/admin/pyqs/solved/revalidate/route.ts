import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { findSolvedPaperMeta, listPublishedSolvedPapers } from "@/lib/pyqs/solved-metadata"
import { clearSolvedPaperCache } from "@/lib/pyqs/solved-paper-loader"
import { SOLVED_PAPERS_REGISTRY } from "@/lib/pyqs/solved-papers"
import { clearExamSolvedIndexCache } from "@/lib/pyqs/subject-index"

/**
 * POST /api/admin/pyqs/solved/revalidate
 * Body: { slug?: string }
 *
 * Clears the in-memory solved-paper and subject-index caches and triggers
 * Next.js on-demand ISR revalidation for one solved paper (or all published
 * and registered solved papers when omitted), including the parent exam page
 * and all subject/topic pages.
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
      // Empty body revalidates all solved papers.
    }

    const revalidated = new Set<string>()
    const addPath = (p: string, type?: "page" | "layout") => {
      if (type) {
        revalidatePath(p, type)
      } else {
        revalidatePath(p)
      }
      revalidated.add(p)
    }

    if (slug) {
      const meta = await findSolvedPaperMeta(slug)
      const reg = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === slug)
      if (!meta && !reg) {
        return NextResponse.json({ error: "Unknown solved paper slug" }, { status: 404 })
      }
      const exam = (meta?.exam || reg?.examSlug || "bpsc").toLowerCase()
      clearSolvedPaperCache(slug)
      clearExamSolvedIndexCache(exam)
      addPath("/pyqs")
      addPath(`/pyqs/${exam}`)
      addPath(`/pyqs/${slug}`)
      addPath(`/pyqs/${slug}/hi`)
      addPath(`/pyqs/${exam}/subject/[subject]`, "page")
      addPath(`/pyqs/${exam}/subject/[subject]/[topic]`, "page")
      addPath("/pyqs/[examId]/subject/[subject]", "page")
      addPath("/pyqs/[examId]/subject/[subject]/[topic]", "page")
      return NextResponse.json({ revalidated: Array.from(revalidated) })
    }

    clearSolvedPaperCache()
    clearExamSolvedIndexCache()
    addPath("/pyqs")
    addPath("/pyqs/[examId]", "page")
    addPath("/pyqs/[examId]/subject/[subject]", "page")
    addPath("/pyqs/[examId]/subject/[subject]/[topic]", "page")

    const published = await listPublishedSolvedPapers()
    const examSet = new Set<string>(SOLVED_PAPERS_REGISTRY.map((e) => e.examSlug.toLowerCase()))
    const slugSet = new Set<string>(SOLVED_PAPERS_REGISTRY.map((e) => e.slug))
    for (const p of published) {
      examSet.add(p.exam.toLowerCase())
      slugSet.add(p.slug)
    }
    for (const exam of examSet) {
      addPath(`/pyqs/${exam}`)
    }
    for (const s of slugSet) {
      addPath(`/pyqs/${s}`)
      addPath(`/pyqs/${s}/hi`)
    }
    return NextResponse.json({ revalidated: Array.from(revalidated) })
  } catch (error) {
    console.error("POST /api/admin/pyqs/solved/revalidate error:", error)
    return NextResponse.json({ error: "Failed to revalidate solved paper" }, { status: 500 })
  }
}
