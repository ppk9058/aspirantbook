import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { updateLessonProgress } from "@/lib/services/tutorial.service"

const patchSchema = z.object({
    lessonId: z.string().min(1),
    percent: z.number().finite().optional(),
    completed: z.boolean().optional(),
})

export async function GET(
    _req: NextRequest,
    context: { params: Promise<{ slug: string }> }
) {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ completedLessonIds: [] })
    }

    const { slug } = await context.params
    const course = await prisma.course.findFirst({
        where: { OR: [{ slug }, { id: slug }] },
        select: {
            id: true,
            chapters: {
                select: {
                    lessons: {
                        select: { id: true },
                    },
                },
            },
        },
    })

    if (!course) {
        return NextResponse.json({ error: "Tutorial not found" }, { status: 404 })
    }

    const lessonIds = course.chapters.flatMap((c) => c.lessons.map((l) => l.id))
    const records = await prisma.progress.findMany({
        where: {
            userId: session.user.id,
            lessonId: { in: lessonIds },
            completed: true,
        },
        select: { lessonId: true },
    })

    return NextResponse.json({
        completedLessonIds: records.map((r) => r.lessonId),
    })
}

export async function PATCH(
    req: NextRequest,
    context: { params: Promise<{ slug: string }> }
) {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { slug } = await context.params
    const body = await req.json().catch(() => null)
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
    }

    const { lessonId, percent, completed } = parsed.data
    const clampedPercent =
        typeof percent === "number" ? Math.max(0, Math.min(100, Math.round(percent))) : undefined
    const isCompleted = completed === true || (typeof clampedPercent === "number" && clampedPercent >= 90)

    await updateLessonProgress(
        {
            userId: session.user.id,
            email: session.user.email || null,
            name: session.user.name || null,
            role: String(session.user.role || "STUDENT"),
            isGuest: false,
            authMethod: "cookie",
        },
        slug,
        lessonId,
        { completed: isCompleted }
    )

    return NextResponse.json({
        ok: true,
        lessonId,
        completed: isCompleted,
        percent: clampedPercent ?? (isCompleted ? 100 : 0),
    })
}
