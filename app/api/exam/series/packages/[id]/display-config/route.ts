import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import { verifyMutationAuth } from "@/lib/exam/audit-helper"
import { getDemoRole } from "@/lib/auth/demo-role"
import {
  getSeriesDisplayConfig,
  saveSeriesDisplayConfig,
} from "@/lib/test-series/display-config"

async function resolveSeries(idOrSlug: string) {
  return prisma.examSeries.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    select: { id: true, slug: true, createdById: true },
  })
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    const cookieStore = await cookies()
    const demoRole = getDemoRole(cookieStore)
    const effectiveRole = session?.user?.role || demoRole
    const userId = session?.user?.id || (demoRole ? `demo-${demoRole.toLowerCase()}` : "")

    if (!session?.user?.id && !demoRole) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (effectiveRole !== "TEACHER" && effectiveRole !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Teacher or Admin access required" },
        { status: 403 }
      )
    }

    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: "Package ID is required" }, { status: 400 })
    }

    const series = await resolveSeries(id)
    if (!series) {
      return NextResponse.json({ error: "Package not found" }, { status: 404 })
    }
    if (effectiveRole !== "ADMIN" && series.createdById !== userId) {
      return NextResponse.json(
        { error: "Forbidden: You do not have permission to view this package" },
        { status: 403 }
      )
    }

    const config = await getSeriesDisplayConfig(series.id)
    return NextResponse.json({ success: true, config })
  } catch (error: any) {
    console.error("[GET /api/exam/series/packages/[id]/display-config] Error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to load display config" },
      { status: 500 }
    )
  }
}

async function handleSave(req: NextRequest, idOrSlug: string) {
  const session = await auth()
  const cookieStore = await cookies()
  const demoRole = getDemoRole(cookieStore)

  const authCheck = verifyMutationAuth({ session, demoRole })
  if (!authCheck.authorized || !authCheck.userId || !authCheck.role) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status || 401 })
  }
  if (!idOrSlug) {
    return NextResponse.json({ error: "Package ID is required" }, { status: 400 })
  }

  const series = await resolveSeries(idOrSlug)
  if (!series) {
    return NextResponse.json({ error: "Package not found" }, { status: 404 })
  }
  if (authCheck.role !== "ADMIN" && series.createdById !== authCheck.userId) {
    return NextResponse.json(
      { error: "Forbidden: You do not have permission to edit this package" },
      { status: 403 }
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  // Accept either the full config object or `{ config: ... }`.
  const payload =
    body && typeof body === "object" && "config" in (body as Record<string, unknown>)
      ? (body as Record<string, unknown>).config
      : body

  const config = await saveSeriesDisplayConfig(series.id, payload, authCheck.userId)

  revalidatePath(`/test-series/${series.slug}`)
  revalidatePath("/test-series")

  return NextResponse.json({ success: true, config })
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    return await handleSave(req, id)
  } catch (error: any) {
    console.error("[PUT /api/exam/series/packages/[id]/display-config] Error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to save display config" },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    return await handleSave(req, id)
  } catch (error: any) {
    console.error("[PATCH /api/exam/series/packages/[id]/display-config] Error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to save display config" },
      { status: 500 }
    )
  }
}
