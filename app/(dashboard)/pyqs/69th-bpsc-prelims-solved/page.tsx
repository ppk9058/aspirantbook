import type { Metadata } from "next"
import {
  BPSC_69TH_META,
  BPSC_69TH_QUESTIONS,
  BPSC_69TH_SECTIONS,
} from "@/data/pyq-solved/bpsc-69th"
import { SolvedPaperClient } from "@/components/pyqs/solved/SolvedPaperClient"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl, getBaseUrl } from "@/lib/seo"

export const dynamic = "force-dynamic"

const CANONICAL_PATH = "/pyqs/69th-bpsc-prelims-solved"

export async function generateMetadata(): Promise<Metadata> {
  const canonical = canonicalUrl(CANONICAL_PATH)
  return {
    title: "69th BPSC Prelims Solved Question Paper (Series A, 150 Questions, Interactive + PDF)",
    description:
      "Complete 150-question 69th BPSC Prelims (Series A) solved paper with interactive MCQs, structured explanations, deleted-question alerts (Q33 & Q122), answer key table, and watermarked downloadable PDF.",
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: "index, follow",
  }
}

export default async function Bpsc69thSolvedPage() {
  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("69th BPSC Prelims")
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
      name: "69th BPSC Prelims Solved Paper",
      url: canonicalUrl(CANONICAL_PATH, baseUrl) || CANONICAL_PATH,
    },
  ])

  return (
    <>
      <SeoJsonLd schemas={[breadcrumbJsonLd]} />
      <SolvedPaperClient
        meta={BPSC_69TH_META}
        questions={BPSC_69TH_QUESTIONS}
        sections={BPSC_69TH_SECTIONS}
        series={series}
      />
    </>
  )
}
