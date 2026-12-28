import type { Metadata } from "next"
import {
  BPSC_70TH_META,
  BPSC_70TH_QUESTIONS,
  BPSC_70TH_SECTIONS,
  BPSC_70TH_HIGH_PRIORITY_REVISION,
} from "@/data/pyq-solved/bpsc-70th"
import { SolvedPaperClient } from "@/components/pyqs/solved/SolvedPaperClient"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl, getBaseUrl } from "@/lib/seo"

export const dynamic = "force-dynamic"

const CANONICAL_PATH = "/pyqs/70th-bpsc-prelims-solved"

export async function generateMetadata(): Promise<Metadata> {
  const canonical = canonicalUrl(CANONICAL_PATH)
  return {
    title: "70th BPSC Prelims Solved Question Paper (Interactive + PDF)",
    description:
      "Complete 70th BPSC Prelims solved paper with interactive MCQs, structured explanations, tables, flowcharts, factual corrections, option-wise analysis, and A4 print-ready PDF.",
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: "index, follow",
  }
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
      <SeoJsonLd schemas={[breadcrumbJsonLd]} />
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
