import type { Metadata } from "next"
import {
  BPSC_71ST_META,
  BPSC_71ST_QUESTIONS,
  BPSC_71ST_SECTIONS,
  BPSC_71ST_HIGH_PRIORITY_REVISION,
} from "@/data/pyq-solved/bpsc-71st"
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

const CANONICAL_PATH = "/pyqs/71st-bpsc-prelims-solved"

const PAGE_TITLE = "71st BPSC Prelims Solved Question Paper (150 Questions, Interactive + PDF)"
const PAGE_DESCRIPTION =
  "Complete 150-question 71st BPSC Prelims (Set H) solved paper with interactive MCQs, structured concept explanations, tables, diagrams, option-wise analysis, BPSC final-key notes, probable MCQs, and A4 print-ready PDF."
const PAGE_KEYWORDS = ["71st BPSC Prelims solved paper", "71st BPSC question paper", "BPSC Prelims 2025 solved", "BPSC Set H answer key", "Bihar BPSC prelims solved"]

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

export default async function Bpsc71stSolvedPage() {
  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("71st BPSC Prelims")
  } catch (err) {
    console.warn("Could not load recommended BPSC test series:", err)
    series = null
  }

  const baseUrl = getBaseUrl()
  const pageUrl = canonicalUrl(CANONICAL_PATH, baseUrl) || CANONICAL_PATH
  const learningResourceJsonLd = buildLearningResourceJsonLd({
    name: BPSC_71ST_META.title,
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
      name: "71st BPSC Prelims Solved Paper",
      url: canonicalUrl(CANONICAL_PATH, baseUrl) || CANONICAL_PATH,
    },
  ])

  return (
    <>
      <SeoJsonLd schemas={[breadcrumbJsonLd, learningResourceJsonLd]} />
      <SolvedPaperClient
        meta={BPSC_71ST_META}
        questions={BPSC_71ST_QUESTIONS}
        sections={BPSC_71ST_SECTIONS}
        highPriorityRevision={BPSC_71ST_HIGH_PRIORITY_REVISION}
        series={series}
      />
    </>
  )
}
