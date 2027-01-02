import { MetadataRoute } from "next"
import { prisma } from "@/lib/prisma"
import { getAllBooks } from "@/lib/books/bookService"
import { getBaseUrl } from "@/lib/seo/core"
import { isThinPyqPaper } from "@/lib/seo/adapters/pyq-paper"
import { deriveLessonSlug } from "@/lib/tutorials/lesson-slug"
import { CONTENT_DATES, sitemapLastMod } from "@/lib/seo/content-dates"
import { isPaperHindiEnabled, listPublishedSolvedPapers } from "@/lib/pyqs/solved-metadata"
import { resolveSitemapEntries } from "@/lib/seo/sitemap-cache"
import { deduplicateSitemapEntries, isIndexableTutorialCourseSlug } from "@/lib/seo/sitemap-dedupe"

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
            url: `${baseUrl}/iet`,
            ...sitemapLastMod(CONTENT_DATES.tutorials),
            changeFrequency: "weekly",
            priority: 0.9,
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
        // Solved PYQ papers are loaded dynamically from the metadata table below.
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
        {
            url: `${baseUrl}/hi/pyqs/bpsc`,
            ...sitemapLastMod(CONTENT_DATES.pyqs),
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pyqs/bpsc/71st-prelims`,
            ...sitemapLastMod(CONTENT_DATES.pyqs),
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/pyqs/bpsc/70th-prelims`,
            ...sitemapLastMod(CONTENT_DATES.pyqs),
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/pyqs/bpsc/69th-prelims`,
            ...sitemapLastMod(CONTENT_DATES.pyqs),
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/pyqs/bpsc/bihar-special`,
            ...sitemapLastMod(CONTENT_DATES.pyqs),
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/pyqs/bpsc/history`,
            ...sitemapLastMod(CONTENT_DATES.pyqs),
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/pyqs/bpsc/science`,
            ...sitemapLastMod(CONTENT_DATES.pyqs),
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/test-series/upsc-prelims-2027`,
            ...sitemapLastMod(CONTENT_DATES.testSeries),
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/test-series/72nd-bpsc-prelims`,
            ...sitemapLastMod(CONTENT_DATES.testSeries),
            changeFrequency: "weekly",
            priority: 0.9,
        },
    ]

    return resolveSitemapEntries(
        "root",
        async () => {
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
                    select: { slug: true, title: true, technology: true, updatedAt: true },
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
                        title: true,
                        technology: true,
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
                .filter((c) => isIndexableTutorialCourseSlug(c.slug))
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

            // Only emit lesson URLs for multi-lesson indexable tutorials.
            // Single-lesson tutorial routes canonicalize to `/tutorials/[slug]`,
            // so emitting them in sitemap.xml creates "Alternate page with proper canonical tag" warnings.
            const tutorialLessonUrls: MetadataRoute.Sitemap = []
            let totalLessonsCount = 0
            let prunedSingleLessonUrls = 0
            let prunedNonTutorialLessons = 0
            for (const c of publishedTutorialsWithLessons) {
                if (!c.slug) continue
                const courseLessons = (c.chapters || []).flatMap((ch) => ch.lessons || [])
                if (!isIndexableTutorialCourseSlug(c.slug)) {
                    prunedNonTutorialLessons += courseLessons.length
                    continue
                }
                if (courseLessons.length <= 1) {
                    prunedSingleLessonUrls += courseLessons.length
                    continue
                }
                for (const l of courseLessons) {
                    totalLessonsCount++
                    tutorialLessonUrls.push({
                        url: `${baseUrl}/tutorials/${c.slug}/${deriveLessonSlug(l)}`,
                        ...sitemapLastMod(c.updatedAt),
                        changeFrequency: "weekly" as const,
                        priority: 0.7,
                    })
                }
            }
            warnIfCapReached("tutorialLessons", totalLessonsCount, 500)

            const solvedPapers = await listPublishedSolvedPapers()
            const solvedPaperUrls: MetadataRoute.Sitemap = []
            for (const sp of solvedPapers) {
                const fallbackDate =
                    sp.slug === "70th-bpsc-prelims-solved"
                        ? CONTENT_DATES.pyq70thSolved
                        : sp.slug === "71st-bpsc-prelims-solved"
                          ? CONTENT_DATES.pyq71stSolved
                          : undefined
                const lastMod = sp.updatedAt.getTime() > 0 ? sitemapLastMod(sp.updatedAt) : sitemapLastMod(fallbackDate)
                solvedPaperUrls.push({
                    url: `${baseUrl}/pyqs/${sp.slug}`,
                    ...lastMod,
                    changeFrequency: "weekly" as const,
                    priority: 0.9,
                })
                if (isPaperHindiEnabled(sp)) {
                    solvedPaperUrls.push({
                        url: `${baseUrl}/pyqs/${sp.slug}/hi`,
                        ...lastMod,
                        changeFrequency: "weekly" as const,
                        priority: 0.85,
                    })
                }
            }

            const rawEntries: MetadataRoute.Sitemap = [
                ...staticRoutes,
                ...solvedPaperUrls,
                ...courseUrls,
                ...bookUrls,
                ...seriesUrls,
                ...quizUrls,
                ...tutorialUrls,
                ...tutorialLessonUrls,
                ...pyqUrls,
                ...pyqPaperUrls,
            ]

            const { entries: dedupedEntries, removedCount } = deduplicateSitemapEntries(rawEntries)
            if (removedCount > 0 || prunedSingleLessonUrls > 0 || prunedNonTutorialLessons > 0) {
                console.info(
                    `[sitemap] Pruned ${removedCount} duplicate/non-canonical URLs, ${prunedSingleLessonUrls} single-lesson canonicalized URLs, and ${prunedNonTutorialLessons} non-tutorial lesson URLs.`
                )
            }
            return dedupedEntries
        },
        {
            // Never cache an empty or static-only sitemap (e.g. built without a database).
            isComplete: (entries) => entries.length > staticRoutes.length,
        }
    )
}

export const dynamic = "force-dynamic";
