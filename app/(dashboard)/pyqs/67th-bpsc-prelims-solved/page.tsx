import type { Metadata } from "next"
import {
  BPSC_67TH_META,
  BPSC_67TH_QUESTIONS,
  BPSC_67TH_SECTIONS,
} from "@/data/pyq-solved/bpsc-67th"
import { SolvedPaperClient } from "@/components/pyqs/solved/SolvedPaperClient"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl, getBaseUrl } from "@/lib/seo"

export const dynamic = "force-dynamic"

const CANONICAL_PATH = "/pyqs/67th-bpsc-prelims-solved"

export async function generateMetadata(): Promise<Metadata> {
  const canonical = canonicalUrl(CANONICAL_PATH)
  return {
    title: "67th BPSC Prelims Solved Question Paper (150 Questions, Interactive + PDF)",
    description:
      "Complete 150-question 67th BPSC Prelims solved paper: Q1–Q60 expanded solutions with A–E interactive MCQs and Q61–Q150 fact-focused notes, tables, answer-key qualifications, and watermarked PDF support.",
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: "index, follow",
  }
}

export default async function Bpsc67thSolvedPage() {
  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("67th BPSC Prelims")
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
      name: "67th BPSC Prelims Solved Paper",
      url: canonicalUrl(CANONICAL_PATH, baseUrl) || CANONICAL_PATH,
    },
  ])

  return (
    <>
      <SeoJsonLd schemas={[breadcrumbJsonLd]} />
      <SolvedPaperClient
        meta={BPSC_67TH_META}
        questions={BPSC_67TH_QUESTIONS}
        sections={BPSC_67TH_SECTIONS}
        series={series}
      />
    </>
  )
}
