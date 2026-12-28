import { BPSC_69TH_Q1_30 } from "./bpsc-69th-q1-30"
import { BPSC_69TH_Q31_60 } from "./bpsc-69th-q31-60"
import { BPSC_69TH_Q61_90 } from "./bpsc-69th-q61-90"
import { BPSC_69TH_Q91_120 } from "./bpsc-69th-q91-120"
import { BPSC_69TH_Q121_150 } from "./bpsc-69th-q121-150"
import type { SolvedPaperMeta, SolvedQuestion } from "./types"

export const BPSC_69TH_META: SolvedPaperMeta = {
  slug: "69th-bpsc-prelims-solved",
  title: "69th BPSC Prelims — Complete Solved Question Paper (150 Questions)",
  shortTitle: "69th BPSC Prelims Solved",
  subtitle:
    "Complete interactive scrolling study page (Series A · Q1–Q150): original questions, supplied answer key, structured readable explanations, interactive MCQs, rotating AspirantBook resource cards, and A4 print-ready PDF.",
  examName: "BPSC",
  year: 2023,
  stage: "PRELIMS",
  totalTargetQuestions: 150,
  batchesLoaded: [1, 2, 3, 4, 5],
  lastUpdated: "December 2026",
  quickRevFootnotes: [
    "Questions 33 and 122 are marked Deleted as per the BPSC Series A answer key (NB-2023-10-06-03.pdf, provisional header) and are excluded from scoring.",
    "All 150 Series A answers verified (150/150 match, 0 mismatches) against NB-2023-10-06-03.pdf.",
  ],
}

/**
 * Complete 69th BPSC Prelims Series A question bank (Q1–Q150).
 */
export const BPSC_69TH_QUESTIONS: SolvedQuestion[] = [
  ...BPSC_69TH_Q1_30,
  ...BPSC_69TH_Q31_60,
  ...BPSC_69TH_Q61_90,
  ...BPSC_69TH_Q91_120,
  ...BPSC_69TH_Q121_150,
]

export const BPSC_69TH_SECTIONS = Array.from(
  BPSC_69TH_QUESTIONS.reduce((map, q) => {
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
