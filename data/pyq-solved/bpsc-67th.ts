import { BPSC_67TH_Q1_10 } from "./bpsc-67th-q1-10"
import { BPSC_67TH_Q11_30 } from "./bpsc-67th-q11-30"
import { BPSC_67TH_Q31_60 } from "./bpsc-67th-q31-60"
import { BPSC_67TH_Q61_80 } from "./bpsc-67th-q61-80"
import { BPSC_67TH_Q81_100 } from "./bpsc-67th-q81-100"
import { BPSC_67TH_Q101_120 } from "./bpsc-67th-q101-120"
import { BPSC_67TH_Q121_150 } from "./bpsc-67th-q121-150"
import type { SolvedPaperMeta, SolvedQuestion } from "./types"

export const BPSC_67TH_META: SolvedPaperMeta = {
  slug: "67th-bpsc-prelims-solved",
  title: "67th BPSC Prelims — Complete Solved Question Paper (150 Questions)",
  shortTitle: "67th BPSC Prelims Solved",
  subtitle:
    "Complete interactive scrolling study handbook (Q1–Q150): all 150 questions with interactive MCQs, expanded solutions, structured comparison tables, option-wise analysis, answer-key qualifications, rotating AspirantBook links, and watermarked PDF support.",
  examName: "BPSC",
  year: 2022,
  stage: "PRELIMS",
  totalTargetQuestions: 150,
  batchesLoaded: [1, 2, 3, 4, 5, 6, 7],
  lastUpdated: "December 2026",
  quickRevFootnotes: [
    "* Q3: Wording and option (E) are ambiguous; verify against the official BPSC final key.",
    "* Q38, Q53, Q54, Q57: Supplied answer retained; review the qualification note inside each question.",
    "* Q60: Supplied markdown contains 4 options (A–D); supplied key gives (A) Rh factor.",
    "* Q61–Q150 are transcribed from 67th BPSC Booklet Series D; QC corrections applied on Q70 (D), Q74 (D), Q81 (E), Q87 (E), Q90 (B), Q120 (D), Q147 (C), Q149 (D).",
    "* Verify scan-flagged items (Q62, Q63, Q65, Q132, Q133, Q136, Q140, Q141) against official sources.",
  ],
}

/**
 * Complete 67th BPSC Prelims question bank (Q1–Q150).
 */
export const BPSC_67TH_QUESTIONS: SolvedQuestion[] = [
  ...BPSC_67TH_Q1_10,
  ...BPSC_67TH_Q11_30,
  ...BPSC_67TH_Q31_60,
  ...BPSC_67TH_Q61_80,
  ...BPSC_67TH_Q81_100,
  ...BPSC_67TH_Q101_120,
  ...BPSC_67TH_Q121_150,
]

export const BPSC_67TH_SECTIONS = Array.from(
  BPSC_67TH_QUESTIONS.reduce((map, q) => {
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
