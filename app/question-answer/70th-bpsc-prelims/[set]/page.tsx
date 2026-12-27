import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BPSC_70TH_QUESTIONS } from "@/data/pyq-solved/bpsc-70th"
import { Bpsc70thSetView } from "@/components/question-answer/Bpsc70thSetView"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"

const QUESTIONS_PER_SET = 10
const TOTAL_SETS = Math.ceil(BPSC_70TH_QUESTIONS.length / QUESTIONS_PER_SET)

export const dynamic = "force-dynamic"

export async function generateStaticParams() {
  return Array.from({ length: TOTAL_SETS }, (_, i) => ({
    set: `set-${i + 1}`,
  }))
}

function parseSetNumber(raw: string): number | null {
  const m = /^set-(\d+)$/i.exec(raw.trim())
  if (!m) return null
  const num = Number(m[1])
  if (!Number.isInteger(num) || num < 1 || num > TOTAL_SETS) return null
  return num
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ set: string }>
}): Promise<Metadata> {
  const { set } = await params
  const setNumber = parseSetNumber(set)
  if (!setNumber) {
    return { title: "Question Set Not Found | AspirantBook" }
  }
  const startQ = (setNumber - 1) * QUESTIONS_PER_SET + 1
  const endQ = Math.min(setNumber * QUESTIONS_PER_SET, BPSC_70TH_QUESTIONS.length)

  return {
    title: `70th BPSC Prelims Q${startQ}–Q${endQ} (Set ${setNumber}) — Solved Questions & Answers | AspirantBook`,
    description: `Practice 70th BPSC Prelims questions ${startQ} to ${endQ} with interactive MCQs, official answer key, structured explanations, tables, flowcharts, and factual corrections.`,
  }
}

export default async function Bpsc70thQuestionSetPage({
  params,
}: {
  params: Promise<{ set: string }>
}) {
  const { set } = await params
  const setNumber = parseSetNumber(set)
  if (!setNumber) {
    notFound()
  }

  const startIdx = (setNumber - 1) * QUESTIONS_PER_SET
  const endIdx = Math.min(startIdx + QUESTIONS_PER_SET, BPSC_70TH_QUESTIONS.length)
  const slice = BPSC_70TH_QUESTIONS.slice(startIdx, endIdx)

  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("70th BPSC Prelims")
  } catch (err) {
    console.warn("Could not load recommended BPSC test series:", err)
    series = null
  }

  return (
    <Bpsc70thSetView
      setNumber={setNumber}
      totalSets={TOTAL_SETS}
      totalQuestions={BPSC_70TH_QUESTIONS.length}
      startQ={startIdx + 1}
      endQ={endIdx}
      questions={slice}
      series={series}
    />
  )
}
