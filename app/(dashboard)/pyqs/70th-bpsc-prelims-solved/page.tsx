import type { Metadata } from "next"
import {
  BPSC_70TH_META,
  BPSC_70TH_QUESTIONS,
  BPSC_70TH_SECTIONS,
  BPSC_70TH_HIGH_PRIORITY_REVISION,
} from "@/data/pyq-solved/bpsc-70th"
import { SolvedPaperClient } from "@/components/pyqs/solved/SolvedPaperClient"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "70th BPSC Prelims Solved Question Paper (Interactive + PDF) | AspirantBook",
  description:
    "Complete 70th BPSC Prelims solved paper with interactive MCQs, structured explanations, tables, flowcharts, factual corrections, option-wise analysis, and A4 print-ready PDF.",
}

export default async function Bpsc70thSolvedPage() {
  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("70th BPSC Prelims")
  } catch (err) {
    console.warn("Could not load recommended BPSC test series:", err)
    series = null
  }

  return (
    <SolvedPaperClient
      meta={BPSC_70TH_META}
      questions={BPSC_70TH_QUESTIONS}
      sections={BPSC_70TH_SECTIONS}
      highPriorityRevision={BPSC_70TH_HIGH_PRIORITY_REVISION}
      series={series}
    />
  )
}
