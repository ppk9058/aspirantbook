import type { Metadata } from "next"
import {
  BPSC_71ST_META,
  BPSC_71ST_QUESTIONS,
  BPSC_71ST_SECTIONS,
  BPSC_71ST_HIGH_PRIORITY_REVISION,
} from "@/data/pyq-solved/bpsc-71st"
import { SolvedPaperClient } from "@/components/pyqs/solved/SolvedPaperClient"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "71st BPSC Prelims Solved Question Paper (150 Questions, Interactive + PDF) | AspirantBook",
  description:
    "Complete 150-question 71st BPSC Prelims (Set H) solved paper with interactive MCQs, structured concept explanations, tables, diagrams, option-wise analysis, BPSC final-key notes, probable MCQs, and A4 print-ready PDF.",
}

export default async function Bpsc71stSolvedPage() {
  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("71st BPSC Prelims")
  } catch (err) {
    console.warn("Could not load recommended BPSC test series:", err)
    series = null
  }

  return (
    <SolvedPaperClient
      meta={BPSC_71ST_META}
      questions={BPSC_71ST_QUESTIONS}
      sections={BPSC_71ST_SECTIONS}
      highPriorityRevision={BPSC_71ST_HIGH_PRIORITY_REVISION}
      series={series}
    />
  )
}
