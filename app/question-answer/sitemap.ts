import { MetadataRoute } from "next"
import { prisma } from "@/lib/prisma"
import { qaPath, examHubPath, yearHubPath } from "@/lib/modules/content-engine/paths"
import { getBaseUrl } from "@/lib/seo/core"
import { BPSC_70TH_QUESTIONS } from "@/data/pyq-solved/bpsc-70th"
import { BPSC_71ST_QUESTIONS } from "@/data/pyq-solved/bpsc-71st"
import { CONTENT_DATES, sitemapLastMod } from "@/lib/seo/content-dates"
import { resolveSitemapEntries } from "@/lib/seo/sitemap-cache"

export const dynamic = "force-dynamic"

const BPSC_QUESTIONS_PER_SET = 10

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const BASE_URL = getBaseUrl()
  if (!BASE_URL) {
    return []
  }
  return resolveSitemapEntries(
    "question-answer",
    async () => {
      const [questions, exams, years] = await Promise.all([
        prisma.contentEngineQuestion.findMany({
          where: {
            isPublished: true,
            slug: { not: null },
            exam: { not: null },
          },
          select: {
            exam: true,
            sub: true,
            slug: true,
            updatedAt: true,
          },
          take: 5000,
        }),
        prisma.contentEngineQuestion.groupBy({
          by: ["exam"],
          where: { isPublished: true, exam: { not: null } },
          _max: { updatedAt: true },
        }),
        prisma.contentEngineQuestion.groupBy({
          by: ["exam", "year"],
          where: { isPublished: true, exam: { not: null }, year: { not: null } },
          _max: { updatedAt: true },
        }),
      ])

      const entries: MetadataRoute.Sitemap = [
        {
          url: `${BASE_URL}/question-answer`,
          ...sitemapLastMod(CONTENT_DATES.questionAnswerHub),
          changeFrequency: "daily",
          priority: 0.9,
        },
      ]

      // Curated BPSC Prelims practice sets (15 sets each for 71st and 70th)
      const bpscSetGroups = [
        { slug: "71st-bpsc-prelims", count: Math.ceil(BPSC_71ST_QUESTIONS.length / BPSC_QUESTIONS_PER_SET) },
        { slug: "70th-bpsc-prelims", count: Math.ceil(BPSC_70TH_QUESTIONS.length / BPSC_QUESTIONS_PER_SET) },
      ]
      for (const group of bpscSetGroups) {
        for (let i = 1; i <= group.count; i++) {
          entries.push({
            url: `${BASE_URL}/question-answer/${group.slug}/set-${i}`,
            ...sitemapLastMod(
              group.slug === "71st-bpsc-prelims"
                ? CONTENT_DATES.bpsc71stPracticeSets
                : CONTENT_DATES.bpsc70thPracticeSets
            ),
            changeFrequency: "monthly",
            priority: 0.7,
          })
        }
      }

      // Exam hubs
      exams.forEach((e) => {
        if (e.exam) {
          entries.push({
            url: `${BASE_URL}${examHubPath("en", e.exam)}`,
            ...sitemapLastMod(e._max?.updatedAt ?? CONTENT_DATES.questionAnswerExamHub),
            changeFrequency: "weekly",
            priority: 0.8,
          })
        }
      })

      // Year hubs
      years.forEach((y) => {
        if (y.exam && y.year) {
          entries.push({
            url: `${BASE_URL}${yearHubPath("en", y.exam, y.year)}`,
            ...sitemapLastMod(y._max?.updatedAt),
            changeFrequency: "monthly",
            priority: 0.7,
          })
        }
      })

      // Question pages
      questions.forEach((q) => {
        if (q.exam && q.sub && q.slug) {
          entries.push({
            url: `${BASE_URL}${qaPath("en", q.exam, q.sub, q.slug)}`,
            ...sitemapLastMod(q.updatedAt),
            changeFrequency: "monthly",
            priority: 0.6,
          })
        }
      })

      return entries
    },
    {
      // Require dynamic DB Q&A entries beyond the hub + curated static sets.
      isComplete: (entries) => entries.length > 31,
    }
  )
}
