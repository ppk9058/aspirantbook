import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"
import { BPSC_71ST_QUESTIONS } from "@/data/pyq-solved/bpsc-71st"
import { Bpsc71stSetView } from "@/components/question-answer/Bpsc71stSetView"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import { parseBpscSetSlug } from "@/lib/modules/content-engine/paths"
import {
  SeoJsonLd,
  buildBreadcrumbListJsonLd,
  buildMetadata,
  canonicalUrl,
  getBaseUrl,
} from "@/lib/seo"

const QUESTIONS_PER_SET = 10
const TOTAL_SETS = Math.ceil(BPSC_71ST_QUESTIONS.length / QUESTIONS_PER_SET)

export const revalidate = 3600

export async function generateStaticParams() {
  return Array.from({ length: TOTAL_SETS }, (_, i) => ({
    set: `set-${i + 1}`,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ set: string }>
}): Promise<Metadata> {
  const { set } = await params
  const parsed = parseBpscSetSlug(set, TOTAL_SETS)
  if (!parsed) {
    return {
      title: "Question Set Not Found",
      robots: { index: false, follow: true },
    }
  }
  const { setNumber } = parsed
  const startQ = (setNumber - 1) * QUESTIONS_PER_SET + 1
  const endQ = Math.min(setNumber * QUESTIONS_PER_SET, BPSC_71ST_QUESTIONS.length)
  return buildMetadata({
    title: `71st BPSC Prelims Q${startQ}–Q${endQ} (Set ${setNumber}) — Solved Questions & Answers`,
    description: `Practice 71st BPSC Prelims questions ${startQ} to ${endQ} with interactive MCQs, official BPSC final answer key, structured concept explanations, tables, diagrams, and option-wise analysis.`,
    canonicalPath: `/question-answer/71st-bpsc-prelims/set-${setNumber}`,
    isPublished: true,
    isIndexable: true,
    keywords: [
      `71st BPSC Prelims set ${setNumber}`,
      `71st BPSC Prelims Q${startQ}-${endQ}`,
      "71st BPSC Prelims preliminary exam solved questions",
      "BPSC prelims practice set",
    ],
  })
}

export default async function Bpsc71stQuestionSetPage({
  params,
}: {
  params: Promise<{ set: string }>
}) {
  const { set } = await params
  const parsed = parseBpscSetSlug(set, TOTAL_SETS)
  if (!parsed) {
    notFound()
  }

  const { setNumber, isCanonical } = parsed
  const canonicalPath = `/question-answer/71st-bpsc-prelims/set-${setNumber}`
  if (!isCanonical) {
    permanentRedirect(canonicalPath)
  }

  const startIdx = (setNumber - 1) * QUESTIONS_PER_SET
  const endIdx = Math.min(startIdx + QUESTIONS_PER_SET, BPSC_71ST_QUESTIONS.length)
  const slice = BPSC_71ST_QUESTIONS.slice(startIdx, endIdx)

  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("71st BPSC Prelims")
  } catch (err) {
    console.warn("Could not load recommended BPSC test series:", err)
    series = null
  }

  const baseUrl = getBaseUrl()
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: "Home", url: canonicalUrl("/", baseUrl) || "/" },
    { name: "BPSC", url: canonicalUrl("/bpsc", baseUrl) || "/bpsc" },
    {
      name: "71st BPSC Prelims Solved Paper",
      url:
        canonicalUrl("/pyqs/71st-bpsc-prelims-solved", baseUrl) ||
        "/pyqs/71st-bpsc-prelims-solved",
    },
    { name: `Set ${setNumber}`, url: canonicalUrl(canonicalPath, baseUrl) || canonicalPath },
  ])

  return (
    <>
      <SeoJsonLd schemas={[breadcrumbJsonLd]} />
      <Bpsc71stSetView
        setNumber={setNumber}
        totalSets={TOTAL_SETS}
        startQ={startIdx + 1}
        endQ={endIdx}
        questions={slice}
        series={series}
      />
    </>
  )
}
