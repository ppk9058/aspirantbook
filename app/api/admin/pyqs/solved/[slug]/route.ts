import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { revalidateSolvedPaperRoutes } from "@/lib/pyqs/solved-r2-client"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const ALLOWED_STATUSES = new Set(["DRAFT", "PUBLISHED", "ARCHIVED"])

export async function PATCH(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getCurrentUserContext()
    if (!user.isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin required" }, { status: 403 })
    }

    const { slug } = await context.params
    const normalizedSlug = slug.trim().toLowerCase()
    const body = await req.json()
    const nextStatus = typeof body?.status === "string" ? body.status.toUpperCase() : ""

    if (!ALLOWED_STATUSES.has(nextStatus)) {
      return NextResponse.json(
        { error: "Invalid status. Expected DRAFT, PUBLISHED, or ARCHIVED." },
        { status: 400 }
      )
    }

    const existing = await prisma.solvedPaper.findUnique({ where: { slug: normalizedSlug } })
    if (!existing) {
      return NextResponse.json({ error: "Solved paper not found" }, { status: 404 })
    }

    const updated = await prisma.solvedPaper.update({
      where: { slug: normalizedSlug },
      data: { status: nextStatus as "DRAFT" | "PUBLISHED" | "ARCHIVED" },
    })

    const revalidatedPaths = revalidateSolvedPaperRoutes(updated.slug, updated.exam)
    return NextResponse.json({ success: true, record: updated, revalidatedPaths })
  } catch (err) {
    console.error("PATCH /api/admin/pyqs/solved/[slug] error:", err)
    const msg = err instanceof Error ? err.message : "Failed to update solved paper status"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
