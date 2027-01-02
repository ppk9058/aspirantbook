import { buildMetadata, buildSeoPackage, buildBreadcrumbListJsonLd, canonicalUrl } from "../core"
import type { SharedSeoOutput } from "../types"
import type { Metadata } from "next"

export function adaptPyqsCatalogSeo(baseUrl?: string): SharedSeoOutput {
  const canonicalPath = "/pyqs"
  const title = "Previous Year Question Papers (PYQs) | AspirantBook"
  const description =
    "Download and practice verified previous year examination papers for BPSC, UPSC, CBSE, and State Boards with answer keys and CBT simulations."

  return buildSeoPackage(
    {
      title,
      description,
      canonicalPath,
      titleAbsolute: true,
      isPublished: true,
      breadcrumbs: [
        { name: "Home", url: canonicalUrl("/", baseUrl) },
        { name: "PYQs", url: canonicalUrl(canonicalPath, baseUrl) },
      ],
    },
    baseUrl
  )
}

/**
 * Builds the /pyqs/[exam] hero + meta description from the published papers
 * that actually exist (count, year range, solved-paper count). Falls back to
 * the stored category description only when no published papers are present,
 * so stale hand-written claims about removed sub-exams cannot survive.
 */
export function buildPyqCategoryDescription(
  category: { name: string; description?: string | null },
  papers: Array<{ year: number }> | null | undefined,
  solvedPaperCount: number = 0
): string {
  if (!papers || papers.length === 0) {
    return (
      category.description ||
      `Download and practice ${category.name} previous year papers with answer keys and detailed analysis.`
    )
  }
  const years = papers
    .map((p) => Number(p.year))
    .filter((y) => Number.isFinite(y) && y > 0)
  const minYear = years.length > 0 ? Math.min(...years) : null
  const maxYear = years.length > 0 ? Math.max(...years) : null
  const yearRange =
    minYear !== null && maxYear !== null
      ? minYear === maxYear
        ? ` (${minYear})`
        : ` (${minYear}–${maxYear})`
      : ""
  const paperWord = papers.length === 1 ? "paper" : "papers"
  const parts = [
    `${papers.length} official ${category.name} previous year ${paperWord}${yearRange}.`,
  ]
  if (solvedPaperCount > 0) {
    const solvedWord = solvedPaperCount === 1 ? "paper" : "papers"
    parts.push(
      `${solvedPaperCount} solved ${solvedWord} with answers and detailed explanations are also available.`
    )
  }
  return parts.join(" ")
}

export function adaptPyqCategorySeo(
  category: {
    name: string
    slug: string
    description?: string | null
    isPublished?: boolean
  },
  baseUrl?: string
): SharedSeoOutput {
  const canonicalPath = `/pyqs/${category.slug}`
  const isBpsc = category.slug.toLowerCase() === "bpsc"
  const title = isBpsc
    ? "BPSC Prelims PYQs (1992–2026) with Solutions | AspirantBook"
    : `${category.name} Previous Year Question Papers (PYQs)`
  const description = isBpsc
    ? "Practice BPSC PYQ and BPSC previous year question paper with solution in Hindi & English, including 71st BPSC PYQ, topic-wise and year-wise papers."
    : category.description ||
      `Download and practice ${category.name} previous year papers with answer keys and detailed analysis.`

  const seo = buildSeoPackage(
    {
      title,
      description,
      canonicalPath,
      titleAbsolute: true,
      isPublished: category.isPublished ?? true,
      breadcrumbs: [
        { name: "Home", url: canonicalUrl("/", baseUrl) },
        { name: "PYQs", url: canonicalUrl("/pyqs", baseUrl) },
        { name: category.name, url: canonicalUrl(canonicalPath, baseUrl) },
      ],
    },
    baseUrl
  )

  if (isBpsc) {
    const enUrl = canonicalUrl("/pyqs/bpsc", baseUrl)
    const hiUrl = canonicalUrl("/hi/pyqs/bpsc", baseUrl)
    seo.metadata.alternates = {
      canonical: enUrl,
      languages: {
        "en-IN": enUrl,
        "hi-IN": hiUrl,
        "x-default": enUrl,
      },
    }
  }

  return seo
}
