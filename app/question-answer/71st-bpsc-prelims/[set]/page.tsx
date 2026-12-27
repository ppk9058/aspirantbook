import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BPSC_71ST_QUESTIONS } from "@/data/pyq-solved/bpsc-71st"
import { Bpsc71stSetView } from "@/components/question-answer/Bpsc71stSetView"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"

const QUESTIONS_PER_SET = 10
const TOTAL_SETS = Math.ceil(BPSC_71ST_QUESTIONS.length / QUESTIONS_PER_SET)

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
  const endQ = Math.min(setNumber * QUESTIONS_PER_SET, BPSC_71ST_QUESTIONS.length)

  return {
    title: `71st BPSC Prelims Q${startQ}–Q${endQ} (Set ${setNumber}) — Solved Questions & Answers | AspirantBook`,
    description: `Practice 71st BPSC Prelims Set H questions ${startQ} to ${endQ} with interactive MCQs, official final answer key, structured explanations, tables, diagrams, and option-wise analysis.`,
  }
}

export default async function Bpsc71stQuestionSetPage({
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
  const endIdx = Math.min(startIdx + QUESTIONS_PER_SET, BPSC_71ST_QUESTIONS.length)
  const slice = BPSC_71ST_QUESTIONS.slice(startIdx, endIdx)

  let series: SeriesPromo | null = null
  try {
    series = await findRelevantSeries("71st BPSC Prelims")
  } catch (err) {
    console.warn("Could not load recommended BPSC test series:", err)
    series = null
  }

  return (
    <Bpsc71stSetView
      setNumber={setNumber}
      totalSets={TOTAL_SETS}
      startQ={startIdx + 1}
      endQ={endIdx}
      questions={slice}
      series={series}
    />
  )
}
