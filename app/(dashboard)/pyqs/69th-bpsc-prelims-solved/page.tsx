import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SolvedPaperServer } from "@/components/pyqs/solved/SolvedPaperServer"
import { loadSolvedPaperPayload } from "@/lib/pyqs/solved-paper-loader"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl, getBaseUrl } from "@/lib/seo"

export const revalidate = 3600

const SLUG = "69th-bpsc-prelims-solved"
const CANONICAL_PATH = `/pyqs/${SLUG}`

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
  const payload = await loadSolvedPaperPayload(SLUG)
  if (!payload) notFound()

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
