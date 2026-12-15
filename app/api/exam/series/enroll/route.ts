import { NextRequest, NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { hasActivePass } from "@/lib/auth/entitlements"

// POST /api/exam/series/enroll  — enroll in a free series or buy pass
export async function POST(req: NextRequest) {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthenticated" }, { status: 401 })
    }
    const userId = session.user.id

    let body: { seriesId: string; enrollType?: string }
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
    }

    const { seriesId, enrollType = "FREE" } = body
    if (!seriesId) {
        return NextResponse.json({ error: "seriesId required" }, { status: 400 })
    }

    // Validate series exists
    const series = await prisma.examSeries.findFirst({
        where: {
            OR: [
                { id: seriesId },
                { slug: seriesId },
            ],
        },
        select: {
            id: true,
            slug: true,
            isFree: true,
            isPro: true,
            price: true,
            isPublished: true,
        },
    })
    if (!series) {
        return NextResponse.json({ error: "Series not found" }, { status: 404 })
    }
    const resolvedId = series.id

    const validType = ["FREE", "PASS", "PURCHASED"].includes(enrollType)
        ? (enrollType as "FREE" | "PASS" | "PURCHASED")
        : "FREE"

    if (validType === "FREE") {
        if ((series.price !== null && series.price > 0) || (!series.isFree && series.isPro)) {
            return NextResponse.json(
                { error: "This test series requires a Pass or Purchase" },
                { status: 403 }
            )
        }
    } else if (validType === "PASS") {
        if (series.price !== null && series.price > 0) {
            return NextResponse.json(
                { error: "This test series is individually priced and cannot be unlocked with a Pass." },
                { status: 402 }
            )
        }
        // Pass entitlement is checked against the DATABASE only (single source
        // of truth: hasActivePass). No session-role shortcut.
        const passActive = await hasActivePass(userId)
        if (!passActive) {
            return NextResponse.json(
                { error: "An active Pass is required to enroll with PASS" },
                { status: 402 }
            )
        }
    } else {
        // PURCHASED cannot be self-claimed via enroll; it is granted server-side
        // only by fulfilPaymentOrder upon verified payment.
        return NextResponse.json(
            { error: "Individual purchases must be completed through checkout." },
            { status: 403 }
        )
    }

    // Upsert enrollment — idempotent
    const enrollment = await prisma.examSeriesEnrollment.upsert({
        where: { userId_seriesId: { userId, seriesId: resolvedId } },
        create: {
            userId,
            seriesId: resolvedId,
            enrollType: validType,
            status: "ACTIVE",
            expiresAt:
                validType === "FREE"
                    ? null
                    : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year for paid
        },
        update: {
            status: "ACTIVE",
            enrollType: validType,
        },
    })

    // Bump usersCount on series for student enrollments only (not teacher/admin)
    if (session.user.role !== "TEACHER" && session.user.role !== "ADMIN") {
        await prisma.examSeries.update({
            where: { id: resolvedId },
            data: { usersCount: { increment: 1 } },
        }).catch(() => {}) // non-fatal
        revalidateTag("exam-series")
    }

    return NextResponse.json({ success: true, enrollment })
}

// GET /api/exam/series/enroll?seriesId=xxx  — check if user is enrolled
export async function GET(req: NextRequest) {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ enrolled: false })
    }
    const userId = session.user.id
    const seriesId = req.nextUrl.searchParams.get("seriesId")
    if (!seriesId) return NextResponse.json({ enrolled: false })

    const [enrollment, series] = await Promise.all([
        prisma.examSeriesEnrollment.findFirst({
            where: {
                userId,
                status: "ACTIVE",
                OR: [
                    { seriesId },
                    { series: { slug: seriesId } },
                ],
            },
            select: { id: true, enrollType: true, enrolledAt: true, expiresAt: true },
        }),
        prisma.examSeries.findFirst({
            where: {
                OR: [
                    { id: seriesId },
                    { slug: seriesId },
                ],
            },
            select: { id: true, isFree: true, isPro: true, freeTests: true },
        }),
    ])

    return NextResponse.json({
        enrolled: !!enrollment,
        enrollment,
        series: series ? {
            id: series.id,
            isFree: series.isFree,
            isPro: series.isPro,
            freeTests: series.freeTests,
        } : null,
    })
}
