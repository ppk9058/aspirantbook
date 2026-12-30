import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { canonicalUrl, getBaseUrl } from "@/lib/seo"
import { SolvedPaperCompact } from "@/components/pyqs/solved/SolvedPaperCompact"
import { findSolvedPaperMeta, isPaperHindiEnabled } from "@/lib/pyqs/solved-metadata"
import { loadSolvedPaperForRender } from "@/lib/pyqs/solved-paper-loader"
import { SOLVED_PAPERS_REGISTRY } from "@/lib/pyqs/solved-papers"

export const revalidate = 3600
export const dynamicParams = true

export async function generateMetadata({
  params,
}: {
  params: Promise<{ examId: string }>
}): Promise<Metadata> {
  const { examId } = await params
  const meta = await findSolvedPaperMeta(examId)
  if (!meta || meta.status !== "PUBLISHED" || !isPaperHindiEnabled(meta)) {
    return { title: "Page Not Found", robots: { index: false, follow: false } }
  }
  const baseUrl = getBaseUrl()
  const enUrl = canonicalUrl(`/pyqs/${meta.slug}`, baseUrl) || `/pyqs/${meta.slug}`
  const hiUrl = canonicalUrl(`/pyqs/${meta.slug}/hi`, baseUrl) || `/pyqs/${meta.slug}/hi`
  const hiTitle = `${meta.title} (हिन्दी)`
  return {
    title: hiTitle,
    description: meta.description || `${meta.title} in Hindi with detailed explanations.`,
    robots: "index, follow",
    alternates: {
      canonical: hiUrl,
      languages: {
        en: enUrl,
        hi: hiUrl,
        "x-default": enUrl,
      },
    },
  }
}

export default async function SolvedPaperHindiPage({
  params,
}: {
  params: Promise<{ examId: string }>
}) {
  const { examId } = await params
  const meta = await findSolvedPaperMeta(examId)
  if (!meta || meta.status !== "PUBLISHED" || !isPaperHindiEnabled(meta)) {
    notFound()
  }

  const paper = await loadSolvedPaperForRender({
    slug: meta.slug,
    lang: "hi",
    r2Key: meta.r2Key,
    r2KeyHi: meta.r2KeyHi,
  })
  if (!paper || paper.questions.length === 0) {
    throw new Error(`Hindi solved paper payload unavailable for "${meta.slug}" (refusing to cache empty page).`)
  }

  const regEntry = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === meta.slug)
  return (
    <SolvedPaperCompact
      paper={paper}
      hindiAvailable={true}
      pdfDownloadUrl={regEntry?.pdfDownloadUrl || `/api/pyqs/solved/${meta.slug}/pdf`}
    />
  )
}
