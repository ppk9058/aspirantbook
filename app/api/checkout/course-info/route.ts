import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getBatchBySlug } from "@/lib/batches-service"
import { auth } from "@/auth"
import { isCourseVisibleToUser } from "@/lib/courses/visibility"

const COURSE_ALIASES: Record<string, string> = {
    "half-yearly-678": "half-yearly-6",
    "half-yearly-78": "half-yearly-6",
    "half-yearly-8": "half-yearly-6",
    "upsc-prelims-mains-batch": "upsc-prelims-mains-comprehensive-batch",
    "upsc-gs-primer": "upsc-gs-foundation-primer",
    "bpsc-prelims-current-affairs": "72nd-bpsc-prelims-current-affairs",
    "bpsc-video-2": "bpsc-2nd-video-tutorial",
    "class-6-mastery": "class-6-complete-mastery-batch",
    "class-6-starter": "class-6-foundation-starter",
    "class-7-excellence": "class-7-academic-excellence-batch",
    "class-7-booster": "class-7-concept-booster",
    "class-8-olympiad": "class-8-olympiad-board-foundation-batch",
    "class-8-essentials": "class-8-pre-foundation-essentials",
    "class-9-target-95": "class-9-target-95-foundation-batch",
    "class-9-bridge": "class-9-cbse-bridge-course",
    "class-10-toppers": "class-10-board-toppers-comprehensive-batch",
    "class-10-revision": "class-10-board-revision-sprint",
}

export async function GET(req: NextRequest) {
    try {
        const session = await auth()
        const userRole = session?.user?.role
        const { searchParams } = new URL(req.url)
        const id = searchParams.get("id") || searchParams.get("courseId") || searchParams.get("slug") || searchParams.get("batchId")

        if (!id) {
            return NextResponse.json({ error: "Missing course or batch identifier" }, { status: 400 })
        }

        const resolvedTarget = COURSE_ALIASES[id] || id

        // 1. Try finding in DB
        const course = await prisma.course.findFirst({
            where: {
                OR: [
                    { id: resolvedTarget },
                    { slug: resolvedTarget },
                    { id },
                    { slug: id },
                ],
            },
            include: {
                chapters: {
                    select: {
                        lessons: {
                            select: { id: true },
                        },
                    },
                },
            },
        })

        if (course) {
            if (!isCourseVisibleToUser(course, userRole)) {
                return NextResponse.json({ error: "Course not found" }, { status: 404 })
            }

            const totalLessons = course.chapters.reduce(
                (acc, ch) => acc + (ch.lessons?.length || 0),
                0
            )

            const priceNum = course.price ?? (course.isPremium ? 1999 : 0)
            const isFree = !course.isPremium && (priceNum === 0 || course.price === 0)

            return NextResponse.json({
                success: true,
                type: "course",
                course: {
                    id: course.id,
                    title: course.title,
                    slug: course.slug,
                    description: course.description,
                    thumbnailUrl: course.thumbnailUrl,
                    price: priceNum,
                    originalPrice: course.originalPrice || (isFree ? 1500 : Math.round(priceNum * 1.5)),
                    discountPercent: course.discountPercent || (isFree ? 100 : 35),
                    isFree,
                    isPremium: course.isPremium,
                    totalLessons,
                },
            })
        }

        // 2. Try finding in Batches service
        const batch = await getBatchBySlug(resolvedTarget) || await getBatchBySlug(id)
        if (batch) {
            const priceClean = typeof batch.price === "number"
                ? batch.price
                : parseInt(String(batch.price ?? "").replace(/[^\d]/g, "") || "0", 10)
            const isFree = (typeof batch.price === "string" && String(batch.price).toLowerCase().includes("free")) || priceClean === 0
            const origClean = typeof batch.originalPrice === "number"
                ? batch.originalPrice
                : parseInt(String(batch.originalPrice ?? "").replace(/[^\d]/g, "") || "0", 10)

            return NextResponse.json({
                success: true,
                type: "batch",
                course: {
                    id: batch.id,
                    title: batch.title,
                    slug: batch.slug,
                    description: batch.targetText || "Comprehensive Batch Preparation",
                    thumbnailUrl: batch.image,
                    price: isFree ? 0 : priceClean,
                    originalPrice: origClean > 0 ? origClean : (isFree ? 1500 : priceClean * 1.5),
                    discountPercent: batch.discount ? parseInt(batch.discount.replace(/[^\d]/g, "") || "0", 10) : (isFree ? 100 : 30),
                    isFree,
                    isPremium: !isFree,
                    totalLessons: 20,
                },
            })
        }

        return NextResponse.json({ error: "Course or batch not found" }, { status: 404 })
    } catch (error) {
        console.error("Error fetching course info for checkout:", error)
        return NextResponse.json({ error: "Failed to fetch course details" }, { status: 500 })
    }
}
