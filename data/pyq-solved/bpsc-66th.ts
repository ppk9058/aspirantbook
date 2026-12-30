import { BPSC_66TH_Q1_30 } from "./bpsc-66th-q1-30"
import { BPSC_66TH_Q31_60 } from "./bpsc-66th-q31-60"
import { BPSC_66TH_Q61_90 } from "./bpsc-66th-q61-90"
import { BPSC_66TH_Q91_120 } from "./bpsc-66th-q91-120"
import { BPSC_66TH_Q121_150 } from "./bpsc-66th-q121-150"
import type { SolvedPaperMeta, SolvedQuestion } from "./types"

export const BPSC_66TH_META: SolvedPaperMeta = {
  slug: "66th-bpsc-prelims-solved",
  title: "66th BPSC Prelims — Complete Solved Question Paper (150 Questions)",
  shortTitle: "66th BPSC Prelims (Series A)",
  subtitle:
    "Complete interactive scrolling study handbook (Series A · Q1–Q150): all 150 questions with 5-option (A–E) interactive MCQs, expanded explanations, structured comparison tables, Unicode math solutions, disputed-answer notes, rotating AspirantBook links, and downloadable PDF support.",
  examName: "BPSC",
  year: 2020,
  stage: "PRELIMS",
  totalTargetQuestions: 150,
  batchesLoaded: [1, 2, 3, 4, 5],
  lastUpdated: "December 2026",
  quickRevFootnotes: [
    "* Answer key status: UNOFFICIAL — cross-check disputed or time-sensitive items against the official BPSC final answer key.",
    "* Q78: First capital of Magadha was Rajagriha/Rajgir, not listed in A–D; expected answer is (E).",
    "* Q99, Q121: Multi-statement / reference-figure cautions retained inside each explanation.",
    "* Q123, Q128: Disputed source-key items — Q123 shows (C) and Q128 shows (D) with notes.",
    "* Q112, Q113 and Q141–Q150 math expressions are formatted in readable Unicode plain text.",
  ],
}

/**
 * Complete 66th BPSC Prelims question bank (Series A · Q1–Q150).
 */
export const BPSC_66TH_QUESTIONS: SolvedQuestion[] = [
  ...BPSC_66TH_Q1_30,
  ...BPSC_66TH_Q31_60,
  ...BPSC_66TH_Q61_90,
  ...BPSC_66TH_Q91_120,
  ...BPSC_66TH_Q121_150,
]

export const BPSC_66TH_SECTIONS = Array.from(
  BPSC_66TH_QUESTIONS.reduce((map, q) => {
    if (!map.has(q.sectionCode)) {
      map.set(q.sectionCode, {
        code: q.sectionCode,
        title: q.section,
        count: 0,
        start: q.number,
        end: q.number,
      })
    }
    const entry = map.get(q.sectionCode)!
    entry.count += 1
    entry.start = Math.min(entry.start, q.number)
    entry.end = Math.max(entry.end, q.number)
    return map
  }, new Map<string, { code: string; title: string; count: number; start: number; end: number }>())
    .values()
)
