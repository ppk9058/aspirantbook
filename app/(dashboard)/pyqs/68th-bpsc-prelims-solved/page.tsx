import type { Metadata } from "next"
import {
  BPSC_68TH_META,
  BPSC_68TH_QUESTIONS,
  BPSC_68TH_SECTIONS,
} from "@/data/pyq-solved/bpsc-68th"
import { SolvedPaperClient } from "@/components/pyqs/solved/SolvedPaperClient"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl, getBaseUrl } from "@/lib/seo"

export const dynamic = "force-dynamic"

const CANONICAL_PATH = "/pyqs/68th-bpsc-prelims-solved"

export async function generateMetadata(): Promise<Metadata> {
  const canonical = canonicalUrl(CANONICAL_PATH)
  return {
    title: "68th BPSC Prelims Solved Question Paper (Series B, Phase 1: Q1–Q25, Interactive + PDF)",
    description:
      "68th BPSC Prelims (Series B) expanded solved paper with 5-option (A–E) interactive MCQs, conceptual foundations, comparison tables, option-wise analysis, Bihar Special notes, probable MCQs, and watermarked PDF support.",
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: "index, follow",
  }
}

export default async function Bpsc68thSolvedPage() {
  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("68th BPSC Prelims")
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
      name: "68th BPSC Prelims Solved Paper",
      url: canonicalUrl(CANONICAL_PATH, baseUrl) || CANONICAL_PATH,
    },
  ])

  return (
    <>
      <SeoJsonLd schemas={[breadcrumbJsonLd]} />
      <SolvedPaperClient
        meta={BPSC_68TH_META}
        questions={BPSC_68TH_QUESTIONS}
        sections={BPSC_68TH_SECTIONS}
        series={series}
      />
    </>
  )
}
