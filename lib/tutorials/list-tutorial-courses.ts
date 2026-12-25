import { prisma } from "@/lib/prisma"
import { toCourseAccessUser } from "@/lib/auth/course-access"

export interface TutorialCourseOption {
    id: string
    title: string
    slug: string
    externalId: string | null
}

/**
 * Cards for the Tutorial Studio merge-target picker.
 * Admins see every tutorial; teachers only see tutorials they own (A8).
 */
export async function listTutorialCoursesForUser(user: {
    role: string
    userId?: string
}): Promise<TutorialCourseOption[]> {
    const accessUser = toCourseAccessUser({ id: user.userId, role: user.role })
    if (accessUser.role !== "ADMIN" && !accessUser.userId) {
        return []
    }

    const courses = await prisma.course.findMany({
        where: accessUser.role === "ADMIN" ? undefined : { createdById: accessUser.userId },
        orderBy: { updatedAt: "desc" },
        select: {
            id: true,
            title: true,
            slug: true,
            externalId: true,
            metadataJson: true,
        },
    })

    return courses
        .filter((c) => {
            let meta: any = null
            try {
                meta = c.metadataJson ? JSON.parse(c.metadataJson) : null
            } catch {
                meta = null
            }
            return meta?.format === "tutorial" || Boolean(c.externalId) || Boolean(meta?.meta)
        })
        .map((c) => ({
            id: c.id,
            title: c.title,
            slug: c.slug,
            externalId: c.externalId,
        }))
}
