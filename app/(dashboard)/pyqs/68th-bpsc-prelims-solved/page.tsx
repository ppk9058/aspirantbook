import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SolvedPaperServer } from "@/components/pyqs/solved/SolvedPaperServer"
import { loadSolvedPaperPayload } from "@/lib/pyqs/solved-paper-loader"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import {
  SeoJsonLd,
  buildBreadcrumbListJsonLd,
  buildLearningResourceJsonLd,
  buildMetadata,
  canonicalUrl,
  getBaseUrl,
} from "@/lib/seo"

export const revalidate = 3600

const SLUG = "68th-bpsc-prelims-solved"
const CANONICAL_PATH = `/pyqs/${SLUG}`

const PAGE_TITLE = "68th BPSC Prelims Solved Question Paper (Series B, Interactive + PDF)"
const PAGE_DESCRIPTION =
  "68th BPSC Prelims (Series B) solved question paper with 5-option (A–E) interactive MCQs, structured conceptual explanations, tables, option-wise analysis, Bihar Special links, answer-key audits, and probable questions."
const PAGE_KEYWORDS = [
  "68th BPSC Prelims solved paper",
  "68th BPSC question paper",
  "BPSC Prelims 2023 Series B solved",
  "BPSC PYQ solved",
  "Bihar BPSC prelims answer key",
]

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

export default async function Bpsc68thSolvedPage() {
  const payload = await loadSolvedPaperPayload(SLUG)
  if (!payload) notFound()

  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("68th BPSC Prelims")
  } catch (err) {
    console.warn("Could not load recommended BPSC test series:", err)
    series = null
  }

  const baseUrl = getBaseUrl()
  const pageUrl = canonicalUrl(CANONICAL_PATH, baseUrl) || CANONICAL_PATH
  const learningResourceJsonLd = buildLearningResourceJsonLd({
    name: payload.meta.title,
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
      name: "68th BPSC Prelims Solved Paper",
      url: canonicalUrl(CANONICAL_PATH, baseUrl) || CANONICAL_PATH,
    },
  ])

  return (
    <>
      <SeoJsonLd schemas={[breadcrumbJsonLd, learningResourceJsonLd]} />
      <SolvedPaperServer
        meta={payload.meta}
        questions={payload.questions}
        sections={payload.sections}
        highPriorityRevision={payload.highPriorityRevision}
        series={series}
      />
    </>
  )
}
