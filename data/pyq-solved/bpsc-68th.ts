import { BPSC_68TH_Q1_25 } from "./bpsc-68th-q1-25"
import type { SolvedPaperMeta, SolvedQuestion } from "./types"

export const BPSC_68TH_META: SolvedPaperMeta = {
  slug: "68th-bpsc-prelims-solved",
  title: "68th BPSC Prelims — Complete Solved Question Paper (Phase 1: Q1–Q25)",
  shortTitle: "68th BPSC Prelims (Series B)",
  subtitle:
    "Interactive scrolling study handbook (Series B · 5-option A–E format): Phase 1 loaded (Q1–Q25) with expanded conceptual foundations, structured comparison tables, option-wise analysis, Bihar Special connections, answer-key audit notes, probable MCQs, and watermarked PDF support.",
  examName: "BPSC",
  year: 2023,
  stage: "PRELIMS",
  totalTargetQuestions: 150,
  batchesLoaded: [1],
  lastUpdated: "December 2026",
  quickRevFootnotes: [
    "* Q7: Answer-key audit required — check the Detailed Explanation and Option-wise Analysis carefully.",
    "* Q24: Editorial note — all three listed processes are chemical changes; hence (E) None of the above.",
    "Source base: 68th BPSC Prelims Series B (paper code 02/FH/CC/PT-2023/144-B), Phase 1 (Q1–Q25). Original 5-option (A–E) structure preserved.",
  ],
}

/**
 * 68th BPSC Prelims Series B question bank (Phase 1: Q1–Q25).
 * Remaining phases (Q26–Q150) plug directly into this array as they are added.
 */
export const BPSC_68TH_QUESTIONS: SolvedQuestion[] = [
  ...BPSC_68TH_Q1_25,
]

export const BPSC_68TH_SECTIONS = Array.from(
  BPSC_68TH_QUESTIONS.reduce((map, q) => {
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
