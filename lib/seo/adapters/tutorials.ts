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

const DEFAULT_AUTHOR_NAME = "Praveen Kumar"

const TECH_TUTORIAL_PATTERN =
  /\b(genai|gen ai|agentic|llm|llms|prompt engineering|rag|mcp|python|typescript|javascript|next\.?js|react|system design|architecture|coding|developer|ai engineer|mlops|langchain|langgraph|vector|embedding|skill\s*&\s*tech|tech)\b/i

export function isTechTutorial(input: {
  title?: string | null
  slug?: string | null
  technology?: string | null
}): boolean {
  const haystack = `${input.technology || ""} ${input.title || ""} ${input.slug || ""}`
  return TECH_TUTORIAL_PATTERN.test(haystack)
}

export function formatTutorialCtrTitle(
  rawTitle: string,
  meta?: { slug?: string | null; technology?: string | null }
): string {
  const topic = rawTitle.replace(/\s+/g, " ").trim()
  const isTech = isTechTutorial({
    title: topic,
    slug: meta?.slug,
    technology: meta?.technology,
  })
  const full = isTech
    ? `${topic}: Complete 2026–2027 Guide + Architecture | AspirantBook`
    : `${topic}: Complete 2026–2027 Guide & Notes | AspirantBook`
  if (full.length <= 60) return full

  const medium = isTech
    ? `${topic}: 2026–2027 Guide | AspirantBook`
    : `${topic}: 2026–2027 Notes | AspirantBook`
  if (medium.length <= 60) return medium

  const brandSuffix = " | AspirantBook"
  if (topic.length + brandSuffix.length <= 60) return `${topic}${brandSuffix}`

  const cut = topic.slice(0, 60 - brandSuffix.length)
  const lastSpace = cut.lastIndexOf(" ")
  const trimmed = (lastSpace > 12 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:?!—-]+$/, "").trim()
  return `${trimmed}${brandSuffix}`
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
    createdAt?: Date | string
    updatedAt?: Date | string
    authorName?: string | null
  },
  baseUrl?: string
): SharedSeoOutput {
  const cleanBase = getBaseUrl(baseUrl)
  const canonicalPath = `/tutorials/${course.slug}`
  const isIndexable =
    Boolean(course.isPublished) &&
    (course.status === "PUBLISHED" || !course.status)
  const ctrTitle = formatTutorialCtrTitle(course.title, {
    slug: course.slug,
    technology: course.technology,
  })
  const url = canonicalUrl(canonicalPath, cleanBase)
  const datePublished = course.createdAt
    ? new Date(course.createdAt).toISOString()
    : undefined
  const dateModified = course.updatedAt
    ? new Date(course.updatedAt).toISOString()
    : datePublished
  const authorName = course.authorName || DEFAULT_AUTHOR_NAME

  const articleJsonLd = buildArticleJsonLd({
    type: "Article",
    headline: course.title,
    description: course.description || "",
    url,
    datePublished,
    dateModified,
    authorName,
    authorType: "Person",
  })

  const techArticleJsonLd = buildArticleJsonLd({
    type: "TechArticle",
    headline: course.title,
    description: course.description || "",
    url,
    datePublished,
    dateModified,
    authorName,
    authorType: "Person",
  })

  return buildSeoPackage(
    {
      title: ctrTitle,
      titleAbsolute: true,
      description: course.description || "",
      canonicalPath,
      isIndexable,
      breadcrumbs: [
        { name: "Home", url: canonicalUrl("/", cleanBase) },
        { name: "Tutorials", url: canonicalUrl("/tutorials", cleanBase) },
        { name: course.title, url },
      ],
      jsonLd: [articleJsonLd, techArticleJsonLd],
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
    createdAt?: Date | string
    updatedAt?: Date | string
    authorName?: string | null
  },
  baseUrl?: string
): SharedSeoOutput {
  const cleanBase = getBaseUrl(baseUrl)
  const canonicalPath = `/tutorials/${tutorial.slug}/${lesson.slug}`
  const title = formatTutorialCtrTitle(`${lesson.title} — ${tutorial.title}`, {
    slug: tutorial.slug,
  })
  const rawDesc = lesson.description || `Read ${lesson.title} from ${tutorial.title} tutorial on AspirantBook.`
  const description = rawDesc.length > 155 ? `${rawDesc.slice(0, 152)}...` : rawDesc
  const isIndexable = lesson.isPublished !== false
  const url = canonicalUrl(canonicalPath, cleanBase)
  const datePublished = lesson.createdAt
    ? new Date(lesson.createdAt).toISOString()
    : undefined
  const dateModified = lesson.updatedAt
    ? new Date(lesson.updatedAt).toISOString()
    : datePublished
  const authorName = lesson.authorName || DEFAULT_AUTHOR_NAME

  const breadcrumbs = [
    { name: "Home", url: canonicalUrl("/", cleanBase) },
    { name: "Tutorials", url: canonicalUrl("/tutorials", cleanBase) },
    { name: tutorial.title, url: canonicalUrl(`/tutorials/${tutorial.slug}`, cleanBase) },
    { name: lesson.title, url },
  ]

  const breadcrumbJsonLd = buildBreadcrumbListJsonLd(breadcrumbs)
  const baseArticleJsonLd = buildArticleJsonLd({
    type: "Article",
    headline: lesson.title,
    description,
    url,
    isAccessibleForFree: !lesson.isGated,
    datePublished,
    dateModified,
    authorName,
    authorType: "Person",
  })
  const techArticleJsonLd = lesson.isGated
    ? {
        ...buildArticleJsonLd({
          type: "TechArticle",
          headline: lesson.title,
          description,
          url,
          isAccessibleForFree: false,
          datePublished,
          dateModified,
          authorName,
          authorType: "Person",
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
        url,
        isAccessibleForFree: true,
        datePublished,
        dateModified,
        authorName,
        authorType: "Person",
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
      jsonLd: [breadcrumbJsonLd, baseArticleJsonLd, techArticleJsonLd],
    },
    cleanBase
  )
}

/**
 * JSON-LD for a tutorial detail page: BreadcrumbList (Home > Tutorials > real
 * title from the database row) plus Article + TechArticle/Course schema.
 */
export function buildTutorialDetailJsonLd(
  course: {
    title: string
    slug: string
    description?: string | null
    isGated?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    authorName?: string | null
  },
  baseUrl?: string
): Array<Record<string, unknown>> {
  const base = getBaseUrl(baseUrl)
  const canonicalPath = `/tutorials/${course.slug}`
  const url = canonicalUrl(canonicalPath, base)
  const datePublished = course.createdAt
    ? new Date(course.createdAt).toISOString()
    : undefined
  const dateModified = course.updatedAt
    ? new Date(course.updatedAt).toISOString()
    : datePublished
  const authorName = course.authorName || DEFAULT_AUTHOR_NAME

  const contentSchema = course.isGated
    ? {
        ...buildArticleJsonLd({
          type: "TechArticle",
          headline: course.title,
          description: course.description || "",
          url,
          isAccessibleForFree: false,
          datePublished,
          dateModified,
          authorName,
          authorType: "Person",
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

  const techArticleSchema = course.isGated
    ? null
    : buildArticleJsonLd({
        type: "TechArticle",
        headline: course.title,
        description: course.description || "",
        url,
        isAccessibleForFree: true,
        datePublished,
        dateModified,
        authorName,
        authorType: "Person",
      })

  return [
    buildBreadcrumbListJsonLd([
      { name: "Home", url: canonicalUrl("/", base) },
      { name: "Tutorials", url: canonicalUrl("/tutorials", base) },
      { name: course.title, url },
    ]),
    contentSchema,
    ...(techArticleSchema ? [techArticleSchema] : []),
  ]
}
