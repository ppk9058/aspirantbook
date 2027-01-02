import {
  buildMetadata,
  buildSeoPackage,
  buildArticleJsonLd,
  buildBreadcrumbListJsonLd,
  buildCourseJsonLd,
  canonicalUrl,
  getBaseUrl,
} from "../core"
import type { SharedSeoOutput } from "../types"

const QUARANTINED_TECH_PATTERNS = [
  /gen-?ai/i,
  /generative[\s-]*ai/i,
  /prompt[\s-]*engineering/i,
  /agentic[\s-]*engineering/i,
  /agentic[\s-]*ai/i,
  /multi[\s-]*agent/i,
  /llm[\s-]*systems?/i,
]

export function isQuarantinedTechTutorial(item: {
  slug?: string | null
  title?: string | null
  technology?: string | null
}): boolean {
  const haystack = `${item.slug || ""} ${item.title || ""} ${item.technology || ""}`
  return QUARANTINED_TECH_PATTERNS.some((re) => re.test(haystack))
}

export function adaptTutorialsCatalogSeo(baseUrl?: string): SharedSeoOutput {
  const canonicalPath = "/tutorials"
  const title = "UPSC & BPSC Interactive Notes (History, Polity, Bihar GK)"
  const description =
    "Interactive UPSC & BPSC subject notes and revision guides covering BPSC biology notes Hindi, Bihar geography notes, and UPSC ancient history notes."

  return buildSeoPackage(
    {
      title,
      description,
      canonicalPath,
      titleAbsolute: true,
      isPublished: true,
      breadcrumbs: [
        { name: "Home", url: canonicalUrl("/", baseUrl) },
        { name: "Tutorials", url: canonicalUrl(canonicalPath, baseUrl) },
      ],
    },
    baseUrl
  )
}

export function adaptTutorialDetailSeo(
  course: {
    id: string
    title: string
    slug: string
    description?: string | null
    technology?: string | null
    isPublished?: boolean
    status?: string
    updatedAt?: Date | string
  },
  baseUrl?: string
): SharedSeoOutput {
  const cleanBase = getBaseUrl(baseUrl)
  const canonicalPath = `/tutorials/${course.slug}`
  const isQuarantined = isQuarantinedTechTutorial(course)
  const isIndexable =
    !isQuarantined &&
    Boolean(course.isPublished) &&
    (course.status === "PUBLISHED" || !course.status)

  const articleJsonLd = buildArticleJsonLd({
    type: "TechArticle",
    headline: course.title,
    description: course.description || "",
    url: canonicalUrl(canonicalPath, cleanBase),
    dateModified: course.updatedAt
      ? new Date(course.updatedAt).toISOString()
      : undefined,
  })

  return buildSeoPackage(
    {
      title: course.title,
      description: course.description || "",
      canonicalPath,
      isIndexable,
      breadcrumbs: [
        { name: "Home", url: canonicalUrl("/", cleanBase) },
        { name: "Tutorials", url: canonicalUrl("/tutorials", cleanBase) },
        { name: course.title, url: canonicalUrl(canonicalPath, cleanBase) },
      ],
      jsonLd: [articleJsonLd],
    },
    cleanBase
  )
}

export function adaptTutorialLessonSeo(
  tutorial: {
    title: string
    slug: string
  },
  lesson: {
    id: string
    title: string
    slug: string
    description?: string | null
    isGated?: boolean
    isPublished?: boolean
    updatedAt?: Date | string
  },
  baseUrl?: string
): SharedSeoOutput {
  const cleanBase = getBaseUrl(baseUrl)
  const canonicalPath = `/tutorials/${tutorial.slug}/${lesson.slug}`
  const title = `${lesson.title} - ${tutorial.title}`
  const rawDesc = lesson.description || `Read ${lesson.title} from ${tutorial.title} tutorial on AspirantBook.`
  const description = rawDesc.length > 158 ? `${rawDesc.slice(0, 155)}...` : rawDesc
  const isQuarantined = isQuarantinedTechTutorial(tutorial)
  const isIndexable = !isQuarantined && lesson.isPublished !== false

  const breadcrumbs = [
    { name: "Home", url: canonicalUrl("/", cleanBase) },
    { name: "Tutorials", url: canonicalUrl("/tutorials", cleanBase) },
    { name: tutorial.title, url: canonicalUrl(`/tutorials/${tutorial.slug}`, cleanBase) },
    { name: lesson.title, url: canonicalUrl(canonicalPath, cleanBase) },
  ]

  const breadcrumbJsonLd = buildBreadcrumbListJsonLd(breadcrumbs)
  const articleJsonLd = lesson.isGated
    ? {
        ...buildArticleJsonLd({
          type: "TechArticle",
          headline: lesson.title,
          description,
          url: canonicalUrl(canonicalPath, cleanBase),
          isAccessibleForFree: false,
          dateModified: lesson.updatedAt ? new Date(lesson.updatedAt).toISOString() : undefined,
        }),
        name: title,
        hasPart: {
          "@type": "WebPageElement",
          isAccessibleForFree: false,
          cssSelector: "[role='region'][aria-label='Content Gate']",
        },
      }
    : buildArticleJsonLd({
        type: "TechArticle",
        headline: lesson.title,
        description,
        url: canonicalUrl(canonicalPath, cleanBase),
        isAccessibleForFree: true,
        dateModified: lesson.updatedAt ? new Date(lesson.updatedAt).toISOString() : undefined,
      })

  return buildSeoPackage(
    {
      title,
      description,
      canonicalPath,
      titleAbsolute: true,
      isIndexable,
      openGraph: {
        title,
        description,
        type: "article",
      },
      breadcrumbs,
      jsonLd: [breadcrumbJsonLd, articleJsonLd],
    },
    cleanBase
  )
}

/**
 * JSON-LD for a tutorial detail page: BreadcrumbList (Home > Tutorials > real
 * title from the database row) plus the content schema. Gated content keeps
 * the paywalled TechArticle shape; open tutorials get a Course schema.
 */
export function buildTutorialDetailJsonLd(
  course: {
    title: string
    slug: string
    description?: string | null
    isGated?: boolean
  },
  baseUrl?: string
): Array<Record<string, unknown>> {
  const base = getBaseUrl(baseUrl)
  const canonicalPath = `/tutorials/${course.slug}`
  const url = canonicalUrl(canonicalPath, base)

  const contentSchema = course.isGated
    ? {
        ...buildArticleJsonLd({
          type: "TechArticle",
          headline: course.title,
          description: course.description || "",
          url,
          isAccessibleForFree: false,
        }),
        name: course.title,
        hasPart: {
          "@type": "WebPageElement",
          isAccessibleForFree: false,
          cssSelector: "[role='region'][aria-label='Content Gate']",
        },
      }
    : buildCourseJsonLd({
        name: course.title,
        description: course.description,
        url,
        providerName: "AspirantBook",
        providerUrl: base || undefined,
      })

  return [
    buildBreadcrumbListJsonLd([
      { name: "Home", url: canonicalUrl("/", base) },
      { name: "Tutorials", url: canonicalUrl("/tutorials", base) },
      { name: course.title, url },
    ]),
    contentSchema,
  ]
}
