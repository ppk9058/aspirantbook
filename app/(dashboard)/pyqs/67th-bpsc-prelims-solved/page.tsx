import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SolvedPaperServer } from "@/components/pyqs/solved/SolvedPaperServer"
import { loadSolvedPaperPayload } from "@/lib/pyqs/solved-paper-loader"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl, getBaseUrl } from "@/lib/seo"

export const revalidate = 3600

const SLUG = "67th-bpsc-prelims-solved"
const CANONICAL_PATH = `/pyqs/${SLUG}`

export async function generateMetadata(): Promise<Metadata> {
  const canonical = canonicalUrl(CANONICAL_PATH)
  return {
    title: "67th BPSC Prelims Solved Question Paper (150 Questions, Interactive + PDF)",
    description:
      "Complete 150-question 67th BPSC Prelims solved paper with interactive MCQs, expanded solutions (Q61–Q150 Series D), tables, answer-key qualifications, and watermarked PDF support.",
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: "index, follow",
  }
}

export default async function Bpsc67thSolvedPage() {
  const payload = await loadSolvedPaperPayload(SLUG)
  if (!payload) notFound()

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
