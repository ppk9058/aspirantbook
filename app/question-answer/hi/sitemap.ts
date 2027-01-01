import { MetadataRoute } from "next"
import { prisma } from "@/lib/prisma"
import { qaPath, examHubPath } from "@/lib/modules/content-engine/paths"
import { getBaseUrl } from "@/lib/seo/core"
import { sitemapLastMod } from "@/lib/seo/content-dates"
import { resolveSitemapEntries } from "@/lib/seo/sitemap-cache"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const BASE_URL = getBaseUrl()
  if (!BASE_URL) {
    return []
  }

  return resolveSitemapEntries(
    "question-answer-hi",
    async () => {
      const [questions, exams] = await Promise.all([
        prisma.contentEngineQuestion.findMany({
          where: {
            isPublished: true,
            slug: { not: null },
            exam: { not: null },
            translations: {
              some: {
                lang: "hi",
                isReviewed: true, // Only reviewed Hindi twins in sitemap
              },
            },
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
          where: {
            isPublished: true,
            exam: { not: null },
            translations: {
              some: {
                lang: "hi",
                isReviewed: true,
              },
            },
          },
          _max: { updatedAt: true },
        }),
      ])

      const latestUpdatedAt = questions.reduce<Date | null>((latest, q) => {
        if (!q.updatedAt) return latest
        if (!latest || q.updatedAt.getTime() > latest.getTime()) return q.updatedAt
        return latest
      }, null)

      const entries: MetadataRoute.Sitemap = [
        {
          url: `${BASE_URL}/question-answer/hi`,
          ...sitemapLastMod(latestUpdatedAt),
          changeFrequency: "daily",
          priority: 0.9,
        },
      ]

      // Hindi exam hubs
      exams.forEach((e) => {
        if (e.exam) {
          entries.push({
            url: `${BASE_URL}${examHubPath("hi", e.exam)}`,
            ...sitemapLastMod(e._max?.updatedAt),
            changeFrequency: "weekly",
            priority: 0.8,
          })
        }
      })

      // Hindi question pages
      questions.forEach((q) => {
        if (q.exam && q.sub && q.slug) {
          entries.push({
            url: `${BASE_URL}${qaPath("hi", q.exam, q.sub, q.slug)}`,
            ...sitemapLastMod(q.updatedAt),
            changeFrequency: "monthly",
            priority: 0.6,
          })
        }
      })

      return entries
    },
    {
      // Only cache when there is at least one reviewed Hindi hub or question beyond the root hub.
      isComplete: (entries) => entries.length > 1,
    }
  )
}
