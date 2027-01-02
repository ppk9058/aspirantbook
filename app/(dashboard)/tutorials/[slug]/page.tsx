import React, { cache } from "react"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { isCourseVisibleToUser } from "@/lib/courses/visibility"
import { isTutorialCatalogEntry } from "@/lib/courses/format"
import { auth } from "@/auth"
import { AspirantbookTutorialView } from "@/components/editor/AspirantbookTutorialView"
import { toSafeCourseDto } from "@/lib/courses/course-dto"

export const dynamic = "force-dynamic"

import { adaptTutorialDetailSeo, buildTutorialDetailJsonLd, buildArticleJsonLd, canonicalUrl, SeoJsonLd } from "@/lib/seo"
import { cleanTutorialMetaDescription, extractModuleHeadings } from "@/lib/tutorials/extract-seo"

const getRequestSession = cache(async () => auth())

const getTutorialCourseMeta = cache(async (slug: string) =>
    prisma.course.findFirst({
        where: { OR: [{ slug }, { id: slug }] },
        select: { id: true, slug: true, title: true, description: true, status: true, isPublished: true, createdById: true, createdAt: true, updatedAt: true },
    })
)

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>
}) {
    const { slug } = await params
    const [session, course] = await Promise.all([
        getRequestSession(),
        getTutorialCourseMeta(slug),
    ])
    const userRole = session?.user?.role
    const userId = session?.user?.id

    if (!course || !isCourseVisibleToUser(course, userRole, userId)) {
        notFound()
    }

    const cleanDescription = cleanTutorialMetaDescription(course.description, course.title, 155)
    return adaptTutorialDetailSeo({ ...course, description: cleanDescription }).metadata
}

import { headers } from "next/headers"
import { resolveAccess } from "@/lib/authwall/resolveAccess"
import { isVerifiedSearchEngineCrawler } from "@/lib/authwall/bot-verify"

export default async function TutorialSlugPage({
    params,
}: {
    params: Promise<{ slug: string }>
}) {
    const { slug } = await params
    const [session, headersList] = await Promise.all([
        getRequestSession(),
        headers(),
    ])
    const userRole = session?.user?.role
    const userId = session?.user?.id
    const [isBot, course] = await Promise.all([
        isVerifiedSearchEngineCrawler(headersList),
        prisma.course.findFirst({
        where: { OR: [{ slug }, { id: slug }] },
        include: {
            chapters: {
                orderBy: { order: "asc" },
                include: {
                    lessons: {
                        orderBy: { order: "asc" },
                        select: {
                            id: true,
                            title: true,
                            order: true,
                            content: true,
                            duration: true,
                            durationText: true,
                            gateMode: true,
                            previewPercentage: true,
                            type: true,
                            videoUrl: true,
                            attachmentType: true,
                            attachmentName: true,
                            versions: {
                                orderBy: { createdAt: "desc" },
                                take: 1,
                                select: { blocks: true },
                            },
                        },
                    },
                },
            },
        },
    })])

    if (!course || !isCourseVisibleToUser(course, userRole, userId) || !isTutorialCatalogEntry(course)) {
        notFound()
    }

    for (const ch of course.chapters || []) {
        for (const l of ch.lessons || []) {
            if ((!l.content || l.content.length === 0) && (l as any).versions?.[0]?.blocks) {
                l.content = JSON.stringify((l as any).versions[0].blocks)
            }
        }
    }

    const isEditor = userRole === "ADMIN" || userRole === "TEACHER"
    const isPaidCourse = Boolean(course.isPremium || (course.price && course.price > 0))

    let hasAccess = false
    if (session?.user?.id) {
        if (isEditor || !isPaidCourse) {
            hasAccess = true
        } else {
            try {
                const [subCheck, enrollment] = await Promise.all([
                    prisma.subscription.findFirst({
                        where: {
                            userId: session.user.id,
                            status: "ACTIVE",
                            endDate: { gte: new Date() },
                        },
                        select: { id: true },
                    }),
                    prisma.enrollment.findUnique({
                        where: {
                            userId_courseId: {
                                userId: session.user.id,
                                courseId: course.id,
                            },
                        },
                        select: { id: true },
                    }),
                ])
                if (subCheck || enrollment) {
                    hasAccess = true
                }
            } catch (e) {
                console.warn("Failed checking tutorial user enrollment:", e)
                hasAccess = isEditor || !isPaidCourse
            }
        }
    } else {
        hasAccess = !isPaidCourse
    }

    // Apply Server-Side Slicing via Centralized resolveAccess
    const viewer = {
        userId: session?.user?.id || null,
        role: userRole || null,
        isVerifiedBot: isBot,
    }

    for (const ch of course.chapters || []) {
        for (const l of ch.lessons || []) {
            const rawLessonMode = (l as any).gateMode
            const effectiveGateMode = rawLessonMode && rawLessonMode !== "inherit" ? rawLessonMode : (ch as any).gateMode
            const effectivePreviewPct = (l as any).previewPercentage !== null && (l as any).previewPercentage !== undefined
                ? (l as any).previewPercentage
                : (ch as any).previewPercentage

            const access = resolveAccess({
                viewer,
                content: l.content,
                containerGate: course,
                itemGate: {
                    gateMode: effectiveGateMode,
                    previewPercentage: effectivePreviewPct,
                },
                isOwner: (course as any).createdById === userId || (course as any).userId === userId,
            })

            if (access.isLockedForGuest) {
                if (access.effectivePercentage === 0 || access.previewBlocks.length === 0) {
                    // Fully locked item: zero content sent to client, title + gate only
                    l.content = ""
                } else if (typeof l.content === "string" && l.content.trim().startsWith("{")) {
                    l.content = JSON.stringify({ blocks: access.previewBlocks })
                } else if (typeof l.content === "string" && l.content.trim().startsWith("[")) {
                    l.content = JSON.stringify(access.previewBlocks)
                } else {
                    l.content = access.previewBlocks
                        .map((b) => (typeof b === "string" ? b : b.html || b.content || ""))
                        .join("\n")
                }
                ;(l as any).isLockedForGuest = true
                ;(l as any).gateTitle = access.gateTitle
                ;(l as any).gateSubtitle = access.gateSubtitle
                ;(l as any).effectivePercentage = access.effectivePercentage
                ;(l as any).totalItemsCount = access.totalItemsCount
                ;(l as any).previewCount = access.previewCount
            }
        }
    }

    const safeCourse = toSafeCourseDto(course, hasAccess, hasAccess)
    const cleanDescription = cleanTutorialMetaDescription(course.description, course.title, 155)

    // Extract visible h2/h3 headings from the first lesson server-side for SEO & "What's inside"
    const firstLessonContent = course.chapters?.[0]?.lessons?.[0]?.content || null
    const extractedHeadings = extractModuleHeadings(firstLessonContent, 20)

    // Up to 3 related tutorials (preferring same technology)
    let relatedTutorials: Array<{
        id: string
        slug: string
        title: string
        description?: string | null
        technology?: string | null
    }> = []
    try {
        const candidates = await prisma.course.findMany({
            where: {
                isPublished: true,
                status: "PUBLISHED",
                id: { not: course.id },
                ...(course.technology ? { technology: course.technology } : {}),
            },
            orderBy: { updatedAt: "desc" },
            take: 6,
            select: { id: true, slug: true, title: true, description: true, technology: true, metadataJson: true },
        })
        relatedTutorials = candidates
            .filter((c) => isTutorialCatalogEntry(c))
            .slice(0, 3)
            .map((c) => ({
                id: c.id,
                slug: c.slug,
                title: c.title,
                description: cleanTutorialMetaDescription(c.description, c.title, 110),
                technology: c.technology || null,
            }))
    } catch (e) {
        console.warn("Failed loading related tutorials:", e)
    }

    // Engine-built BreadcrumbList + Course/TechArticle + Article schema with Person author & timestamps
    const datePublished = course.createdAt ? new Date(course.createdAt).toISOString() : undefined
    const dateModified = course.updatedAt ? new Date(course.updatedAt).toISOString() : datePublished
    const baseSchemas = buildTutorialDetailJsonLd({
        title: course.title,
        slug: course.slug || slug,
        description: cleanDescription,
        isGated: Boolean(course.isGated),
        createdAt: course.createdAt,
        updatedAt: course.updatedAt,
    })
    const articleSchema = buildArticleJsonLd({
        type: "Article",
        headline: course.title,
        description: cleanDescription,
        url: canonicalUrl(`/tutorials/${course.slug || slug}`),
        isAccessibleForFree: !course.isGated,
        datePublished,
        dateModified,
        authorName: "Praveen Kumar",
        authorType: "Person",
    })
    const jsonLd = [...baseSchemas, articleSchema]

    return (
        <>
            <SeoJsonLd schemas={jsonLd} />
            <AspirantbookTutorialView
                course={safeCourse as any}
                chapters={safeCourse.chapters as any}
                isEditor={isEditor}
                relatedTutorials={relatedTutorials}
                extractedHeadings={extractedHeadings}
            />
        </>
    )
}

