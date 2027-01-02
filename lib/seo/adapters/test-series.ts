import { buildMetadata, buildSeoPackage, buildItemListJsonLd, canonicalUrl } from "../core"
import type { SharedSeoOutput } from "../types"

export function adaptTestSeriesCatalogSeo(
  baseUrl?: string,
  series?: Array<{ title: string; slug?: string | null; price?: number | null; isFree?: boolean }>
): SharedSeoOutput {
  const canonicalPath = "/test-series"
  const title = "UPSC 2027 & 72nd BPSC Prelims Test Series (Free Mocks)"
  const description =
    "Attempt the 72nd BPSC test series, UPSC prelims mock test 2027, and bilingual BPSC mock exams with real-time ranking and detailed solutions."

  const seriesItems = (series || [])
    .filter((s) => Boolean(s.slug))
    .map((s, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Course",
        name: s.title,
        url: canonicalUrl(`/test-series/${s.slug}`, baseUrl),
        provider: {
          "@type": "Organization",
          name: "AspirantBook",
        },
        offers: {
          "@type": "Offer",
          price: String(typeof s.price === "number" && s.price > 0 ? s.price : 0),
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
        },
      },
    }))

  return buildSeoPackage(
    {
      title,
      description,
      canonicalPath,
      titleAbsolute: true,
      isPublished: true,
      breadcrumbs: [
        { name: "Home", url: canonicalUrl("/", baseUrl) },
        { name: "Test Series", url: canonicalUrl(canonicalPath, baseUrl) },
      ],
      jsonLd:
        seriesItems.length > 0
          ? [
              {
                "@context": "https://schema.org",
                "@type": "ItemList",
                name: "UPSC CSE 2027 & 72nd BPSC Online Test Series",
                numberOfItems: seriesItems.length,
                itemListElement: seriesItems,
              },
            ]
          : [],
    },
    baseUrl
  )
}

export function adaptTestSeriesDetailSeo(
  series: {
    id: string
    title: string
    slug?: string | null
    description?: string | null
    isPublished?: boolean
    isArchived?: boolean
    examName?: string | null
    isFree?: boolean
    price?: number | null
  },
  baseUrl?: string
): SharedSeoOutput {
  const isAvailable = (series.isPublished ?? true) && !series.isArchived
  const canonicalSlug = series.slug || series.id
  const canonicalPath = `/test-series/${canonicalSlug}`
  const title = `${series.title} Test Series & Mock Tests | AspirantBook`
  const description =
    series.description ||
    `Take online mock tests for ${series.title}. Real-time analytics, all-India ranking, and detailed solutions.`

  let offer: Record<string, unknown> | undefined = undefined
  if (isAvailable) {
    if (typeof series.price === "number" && series.price > 0) {
      offer = {
        "@type": "Offer",
        price: String(series.price),
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: canonicalUrl(canonicalPath, baseUrl),
      }
    } else if (series.isFree || series.price === 0) {
      offer = {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: canonicalUrl(canonicalPath, baseUrl),
      }
    }
  }

  const jsonLdItem = isAvailable
    ? offer
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: series.title,
          description,
          url: canonicalUrl(canonicalPath, baseUrl),
          offers: offer,
        }
      : {
          "@context": "https://schema.org",
          "@type": "Product",
          name: series.title,
          description,
          url: canonicalUrl(canonicalPath, baseUrl),
        }
    : null

  return buildSeoPackage(
    {
      title,
      description,
      canonicalPath,
      titleAbsolute: true,
      isPublished: isAvailable,
      breadcrumbs: [
        { name: "Home", url: canonicalUrl("/", baseUrl) },
        { name: "Test Series", url: canonicalUrl("/test-series", baseUrl) },
        { name: series.title, url: canonicalUrl(canonicalPath, baseUrl) },
      ],
      jsonLd: jsonLdItem ? [jsonLdItem] : [],
    },
    baseUrl
  )
}
