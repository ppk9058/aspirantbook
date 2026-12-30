import { MetadataRoute } from "next"
import { prisma } from "@/lib/prisma"
import { getAllBooks } from "@/lib/books/bookService"
import { getBaseUrl } from "@/lib/seo/core"
import { isThinPyqPaper } from "@/lib/seo/adapters/pyq-paper"
import { deriveLessonSlug } from "@/lib/tutorials/lesson-slug"
import { CONTENT_DATES, sitemapLastMod } from "@/lib/seo/content-dates"

export const revalidate = 3600 // 1 hour

const warnedCaps = new Set<string>()

function warnIfCapReached(moduleName: string, count: number, cap = 500) {
    if (count >= cap && !warnedCaps.has(moduleName)) {
        warnedCaps.add(moduleName)
        console.warn(`[sitemap] Warning: module "${moduleName}" reached the limit of ${cap} records. Additional URLs may be omitted from root sitemap.`)
    }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = getBaseUrl()
    if (!baseUrl) {
        return []
    }

    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: `${baseUrl}/`,
            ...sitemapLastMod(CONTENT_DATES.home),
            changeFrequency: "daily",
            priority: 1.0,
        },
        {
            url: `${baseUrl}/about`,
            ...sitemapLastMod(CONTENT_DATES.about),
            changeFrequency: "monthly",
            priority: 0.7,
        },
        {
            url: `${baseUrl}/courses`,
            ...sitemapLastMod(CONTENT_DATES.courses),
            changeFrequency: "daily",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/books`,
            ...sitemapLastMod(CONTENT_DATES.books),
            changeFrequency: "daily",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/test-series`,
            ...sitemapLastMod(CONTENT_DATES.testSeries),
            changeFrequency: "daily",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/tutorials`,
            ...sitemapLastMod(CONTENT_DATES.tutorials),
            changeFrequency: "daily",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/current-affairs-quizzes`,
            ...sitemapLastMod(CONTENT_DATES.currentAffairsQuizzes),
            changeFrequency: "daily",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/bpsc`,
            ...sitemapLastMod(CONTENT_DATES.bpscHub),
            changeFrequency: "daily",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pyqs`,
            ...sitemapLastMod(CONTENT_DATES.pyqs),
            changeFrequency: "daily",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/pyqs/71st-bpsc-prelims-solved`,
            ...sitemapLastMod(CONTENT_DATES.pyq71stSolved),
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pyqs/70th-bpsc-prelims-solved`,
            ...sitemapLastMod(CONTENT_DATES.pyq70thSolved),
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pyqs/69th-bpsc-prelims-solved`,
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pyqs/68th-bpsc-prelims-solved`,
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pyqs/67th-bpsc-prelims-solved`,
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/practice`,
            ...sitemapLastMod(CONTENT_DATES.practice),
            changeFrequency: "weekly",
            priority: 0.7,
        },
        {
            url: `${baseUrl}/shipping`,
            ...sitemapLastMod(CONTENT_DATES.shipping),
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${baseUrl}/terms`,
            ...sitemapLastMod(CONTENT_DATES.terms),
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${baseUrl}/privacy`,
            ...sitemapLastMod(CONTENT_DATES.privacy),
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${baseUrl}/refund`,
            ...sitemapLastMod(CONTENT_DATES.refund),
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${baseUrl}/contact`,
            ...sitemapLastMod(CONTENT_DATES.contact),
            changeFrequency: "monthly",
            priority: 0.6,
        },
        {
            url: `${baseUrl}/pricing`,
            ...sitemapLastMod(CONTENT_DATES.pricing),
            changeFrequency: "weekly",
            priority: 0.7,
        },
    ]

    const [
        publishedCourses,
        allBooks,
        publishedSeries,
        publishedQuizzes,
        publishedPyqs,
        publishedPapers,
        publishedTutorialsWithLessons,
    ] = await Promise.all([
        prisma.course.findMany({
            where: { status: "PUBLISHED" },
            select: { slug: true, updatedAt: true },
            take: 500,
        }),
        getAllBooks(),
        prisma.examSeries.findMany({
            where: {
                isPublished: true,
                isArchived: false,
                slug: { notIn: ["current-affairs-system-series", "pyq-system-series", "unassigned-tests-system-series"] },
            },
            select: { slug: true, updatedAt: true },
            take: 500,
        }),
        prisma.examTest.findMany({
            where: {
                testType: "CURRENT_AFFAIRS",
                isPublished: true,
            },
            select: { id: true, title: true, updatedAt: true },
            take: 500,
        }),
        prisma.pyqCategory.findMany({
            where: { isPublished: true },
            select: { slug: true, updatedAt: true },
            take: 500,
        }),
        prisma.pyqPaper.findMany({
            where: { status: "PUBLISHED" },
            include: {
                category: { select: { slug: true } },
            },
            take: 500,
        }),
        prisma.course.findMany({
            where: { status: "PUBLISHED" },
            select: {
                slug: true,
                updatedAt: true,
                chapters: {
                    select: {
                        lessons: {
                            where: {
                                OR: [
                                    { isTrial: true },
                                    { gateMode: "free" },
                                    { gateMode: "inherit" },
                                    { previewPercentage: { gt: 0 } },
                                ],
                            },
                            select: {
                                id: true,
                                title: true,
                                externalId: true,
                                createdAt: true,
                            },
                        },
                    },
                },
            },
            take: 500,
        }),
    ])

    warnIfCapReached("courses", publishedCourses.length, 500)
    warnIfCapReached("examSeries", publishedSeries.length, 500)
    warnIfCapReached("currentAffairsQuizzes", publishedQuizzes.length, 500)
    warnIfCapReached("pyqCategories", publishedPyqs.length, 500)
    warnIfCapReached("pyqPapers", publishedPapers.length, 500)

    const courseUrls: MetadataRoute.Sitemap = publishedCourses
        .filter((c) => !!c.slug)
        .map((c) => ({
            url: `${baseUrl}/courses/${c.slug}`,
            ...sitemapLastMod(c.updatedAt),
            changeFrequency: "weekly",
            priority: 0.8,
        }))

    const bookUrls: MetadataRoute.Sitemap = allBooks
        .filter((b) => !!b.slug || !!b.id)
        .map((b) => ({
            url: `${baseUrl}/books/${b.slug || b.id}`,
            ...sitemapLastMod(b.updatedAt),
            changeFrequency: "weekly",
            priority: 0.8,
        }))

    const seriesUrls: MetadataRoute.Sitemap = publishedSeries
        .filter((s) => !!s.slug)
        .map((s) => ({
            url: `${baseUrl}/test-series/${s.slug}`,
            ...sitemapLastMod(s.updatedAt),
            changeFrequency: "weekly",
            priority: 0.8,
        }))

    const { getQuizSlug } = await import("@/lib/current-affairs/slugs")
    const quizUrls: MetadataRoute.Sitemap = publishedQuizzes
        .map((q) => ({
            url: `${baseUrl}/current-affairs-quizzes/${getQuizSlug(q)}`,
            ...sitemapLastMod(q.updatedAt),
            changeFrequency: "daily",
            priority: 0.8,
        }))

    const tutorialUrls: MetadataRoute.Sitemap = publishedCourses
        .filter((c) => {
            const lowerSlug = (c.slug || "").toLowerCase()
            return !lowerSlug.includes("video") && c.slug !== "72nd-bpsc-prelims-current-affairs"
        })
        .map((c) => ({
            url: `${baseUrl}/tutorials/${c.slug}`,
            ...sitemapLastMod(c.updatedAt),
            changeFrequency: "weekly" as const,
            priority: 0.7,
        }))

    const pyqUrls: MetadataRoute.Sitemap = publishedPyqs
        .filter((p) => !!p.slug)
        .map((p) => ({
            url: `${baseUrl}/pyqs/${p.slug}`,
            ...sitemapLastMod(p.updatedAt),
            changeFrequency: "weekly" as const,
            priority: 0.8,
        }))

    const pyqPaperUrls: MetadataRoute.Sitemap = publishedPapers
        .filter((p) => !isThinPyqPaper(p) && !!p.category?.slug && !!p.slug)
        .map((p) => ({
            url: `${baseUrl}/pyqs/${p.category.slug}/${p.slug}`,
            ...sitemapLastMod(p.updatedAt),
            changeFrequency: "weekly" as const,
            priority: 0.8,
        }))

    const tutorialLessonUrls: MetadataRoute.Sitemap = []
    let totalLessonsCount = 0
    for (const c of publishedTutorialsWithLessons) {
        if (!c.slug) continue
        for (const ch of c.chapters || []) {
            for (const l of ch.lessons || []) {
                totalLessonsCount++
                tutorialLessonUrls.push({
                    url: `${baseUrl}/tutorials/${c.slug}/${deriveLessonSlug(l)}`,
                    ...sitemapLastMod(c.updatedAt),
                    changeFrequency: "weekly" as const,
                    priority: 0.7,
                })
            }
        }
    }
    warnIfCapReached("tutorialLessons", totalLessonsCount, 500)

    return [
        ...staticRoutes,
        ...courseUrls,
        ...bookUrls,
        ...seriesUrls,
        ...quizUrls,
        ...tutorialUrls,
        ...tutorialLessonUrls,
        ...pyqUrls,
        ...pyqPaperUrls,
    ]
}

export const dynamic = "force-dynamic";
