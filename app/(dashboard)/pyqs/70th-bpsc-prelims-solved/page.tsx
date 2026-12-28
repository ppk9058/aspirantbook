import type { Metadata } from "next"
import {
  BPSC_70TH_META,
  BPSC_70TH_QUESTIONS,
  BPSC_70TH_SECTIONS,
  BPSC_70TH_HIGH_PRIORITY_REVISION,
} from "@/data/pyq-solved/bpsc-70th"
import { SolvedPaperClient } from "@/components/pyqs/solved/SolvedPaperClient"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import {
  SeoJsonLd,
  buildBreadcrumbListJsonLd,
  buildLearningResourceJsonLd,
  buildMetadata,
  canonicalUrl,
  getBaseUrl,
} from "@/lib/seo"

// Public solved-paper content is static; cache the rendered page with ISR so
// crawlers and students get a cached response instead of re-rendering ~150
// question cards on every request. The DB lookup for the promo card is
// best-effort and falls back to null.
export const revalidate = 3600

const CANONICAL_PATH = "/pyqs/70th-bpsc-prelims-solved"

const PAGE_TITLE = "70th BPSC Prelims Solved Question Paper (Interactive + PDF)"
const PAGE_DESCRIPTION =
  "Complete 70th BPSC Prelims solved paper with interactive MCQs, structured explanations, tables, flowcharts, factual corrections, option-wise analysis, and A4 print-ready PDF."
const PAGE_KEYWORDS = ["70th BPSC Prelims solved paper", "70th BPSC question paper", "BPSC Prelims 2024 solved", "BPSC PYQ solved", "Bihar BPSC prelims answer key"]

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    canonicalPath: CANONICAL_PATH,
    isPublished: true,
    isIndexable: true,
    keywords: PAGE_KEYWORDS,
  })
}

export default async function Bpsc70thSolvedPage() {
  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("70th BPSC Prelims")
  } catch (err) {
    console.warn("Could not load recommended BPSC test series:", err)
    series = null
  }

  const baseUrl = getBaseUrl()
  const pageUrl = canonicalUrl(CANONICAL_PATH, baseUrl) || CANONICAL_PATH
  const learningResourceJsonLd = buildLearningResourceJsonLd({
    name: BPSC_70TH_META.title,
    description: PAGE_DESCRIPTION,
    url: pageUrl,
    inLanguage: "en",
    learningResourceType: "Solved Question Paper",
    educationalLevel: "Competitive Exam",
    about: "BPSC Prelims",
    providerUrl: baseUrl || undefined,
  })
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: "Home", url: canonicalUrl("/", baseUrl) || "/" },
    { name: "PYQs", url: canonicalUrl("/pyqs", baseUrl) || "/pyqs" },
    { name: "BPSC", url: canonicalUrl("/bpsc", baseUrl) || "/bpsc" },
    {
      name: "70th BPSC Prelims Solved Paper",
      url: canonicalUrl(CANONICAL_PATH, baseUrl) || CANONICAL_PATH,
    },
  ])

  return (
    <>
      <SeoJsonLd schemas={[breadcrumbJsonLd, learningResourceJsonLd]} />
      <SolvedPaperClient
        meta={BPSC_70TH_META}
        questions={BPSC_70TH_QUESTIONS}
        sections={BPSC_70TH_SECTIONS}
        highPriorityRevision={BPSC_70TH_HIGH_PRIORITY_REVISION}
        series={series}
      />
    </>
  )
}
