import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { clearSolvedPaperCache } from "@/lib/pyqs/solved-paper-loader"
import { SOLVED_PAPERS_REGISTRY } from "@/lib/pyqs/solved-papers"

/**
 * POST /api/admin/pyqs/solved/revalidate
 * Body: { slug?: string }
 *
 * Clears the in-memory solved-paper cache and triggers Next.js on-demand ISR
 * revalidation for one solved paper (or all registered solved papers when omitted).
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
      const exists = SOLVED_PAPERS_REGISTRY.some((e) => e.slug === slug)
      if (!exists) {
        return NextResponse.json({ error: "Unknown solved paper slug" }, { status: 404 })
      }
      clearSolvedPaperCache(slug)
      revalidatePath(`/pyqs/${slug}`)
      return NextResponse.json({ revalidated: [`/pyqs/${slug}`] })
    }

    clearSolvedPaperCache()
    const paths = SOLVED_PAPERS_REGISTRY.map((e) => {
      const p = `/pyqs/${e.slug}`
      revalidatePath(p)
      return p
    })
    return NextResponse.json({ revalidated: paths })
  } catch (error) {
    console.error("POST /api/admin/pyqs/solved/revalidate error:", error)
    return NextResponse.json({ error: "Failed to revalidate solved paper" }, { status: 500 })
  }
}
