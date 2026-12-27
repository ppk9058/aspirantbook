import { BPSC_71ST_Q1_25 } from "./bpsc-71st-q1-25"
import { BPSC_71ST_Q26_50 } from "./bpsc-71st-q26-50"
import { BPSC_71ST_Q51_75 } from "./bpsc-71st-q51-75"
import { BPSC_71ST_Q76_100 } from "./bpsc-71st-q76-100"
import { BPSC_71ST_Q101_125 } from "./bpsc-71st-q101-125"
import { BPSC_71ST_Q126_150 } from "./bpsc-71st-q126-150"
import type { SolvedPaperMeta, SolvedQuestion } from "./types"

export const BPSC_71ST_META: SolvedPaperMeta = {
  slug: "71st-bpsc-prelims-solved",
  title: "71st BPSC Prelims — Complete Solved Question Paper (150 Questions)",
  shortTitle: "71st BPSC Prelims Solved",
  subtitle:
    "Complete interactive study handbook (Set H · Q1–Q150): original questions, official BPSC final answer key, structured concept explanations, tables, diagrams, option-wise analysis, BPSC facts, probable MCQs, and A4 print-ready PDF.",
  examName: "BPSC",
  year: 2025,
  stage: "PRELIMS",
  totalTargetQuestions: 150,
  batchesLoaded: [1, 2, 3],
  lastUpdated: "December 2026",
  quickRevFootnotes: [
    "* Q20's threshold must be checked against the exact NFHS-5-derived state-wise MPI table used by the examiner.",
    "* Q32's keyed option is imprecisely worded: the Attorney General advises the Government of India, not simply the President personally.",
    "Questions 44, 50, 121 and 136 were deleted by BPSC in the final answer key and must not be evaluated.",
    "* Q65: The precise Bihar state animal name is Gaur (Indian Bison); \"Bull\" in the option is imprecise.",
    "* Q68: 95% should be understood as the reported resource-share claim, not automatically as current production.",
    "* Q80: A fuse protects equipment from excessive current; RCCB and earthing are more directly relevant to electric-shock protection.",
    "* Q86: The supplied explanation about toxic compounds from ordinary oil and zinc is not sufficiently established as a universal rule.",
    "* Q109: Final BPSC key gives D — recorded martyr name was Rang Nath Sharma (Raghunath Sharma).",
    "* Q110: Final BPSC key gives D — Shri Krishna Singh headed the Bihar ministry from July 1937 (Premier), not newly appointed in March 1939.",
    "* Q124: Final BPSC key gives A — Patna Harkara (1855, Urdu), earlier than Bihar Bandhu (1872).",
  ],
}

/**
 * Complete 71st BPSC Prelims Set H question bank (Q1–Q150).
 */
export const BPSC_71ST_QUESTIONS: SolvedQuestion[] = [
  ...BPSC_71ST_Q1_25,
  ...BPSC_71ST_Q26_50,
  ...BPSC_71ST_Q51_75,
  ...BPSC_71ST_Q76_100,
  ...BPSC_71ST_Q101_125,
  ...BPSC_71ST_Q126_150,
]

export const BPSC_71ST_HIGH_PRIORITY_REVISION: {
  group: string
  items: { q: string; a: string }[]
}[] = [
  {
    group: "1. History and Bihar History",
    items: [
      { q: "Who founded the Bihar Provincial Kisan Sabha in 1929?", a: "Swami Sahajanand Saraswati." },
      { q: "Which system was abolished following the Champaran Agrarian Enquiry?", a: "Tinkathia System." },
      { q: "Who was the first commander of the Indian National Army?", a: "Mohan Singh." },
      { q: "Who was the first president of the All India Kisan Sabha?", a: "Swami Sahajanand Saraswati." },
      { q: "Which Buddhist Council was held at Vaishali?", a: "Second Buddhist Council." },
    ],
  },
  {
    group: "2. Ancient India",
    items: [
      { q: "Who appointed Dharma Mahamatras?", a: "Ashoka." },
      { q: "Which ruler built Chola Gangam Lake?", a: "Rajendra Chola I." },
      { q: "Who wrote Sahitya Lahari?", a: "Surdas." },
      { q: "Which dynasty succeeded the Shungas?", a: "Kanva dynasty." },
    ],
  },
  {
    group: "3. Bihar Geography and Current Affairs",
    items: [
      { q: "Nagi and Nakti Bird Sanctuaries are located in which district?", a: "Jamui." },
      { q: "Which four districts benefit from the Kosi-Mechi Link Project?", a: "Araria, Purnea, Kishanganj and Katihar." },
      { q: "Which organisation identifies Important Bird and Biodiversity Areas?", a: "BirdLife International." },
      { q: "Which district hosted the National Panchayati Raj Day event in Bihar in 2025?", a: "Madhubani." },
    ],
  },
  {
    group: "4. Science and International Current Affairs",
    items: [
      { q: "Which satellite was carried by GSLV-F15?", a: "NVS-02." },
      { q: "What was the main objective of Lunar Trailblazer?", a: "Mapping water on the Moon." },
      { q: "Which five languages received Classical Language status in October 2024?", a: "Marathi, Bengali, Assamese, Pali and Prakrit." },
      { q: "Which glacier was declared dead in Nepal in May 2025?", a: "Yala Glacier." },
    ],
  },
]

export const BPSC_71ST_SECTIONS = Array.from(
  BPSC_71ST_QUESTIONS.reduce((map, q) => {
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
    entry.end = q.number
    return map
  }, new Map<string, { code: string; title: string; count: number; start: number; end: number }>())
    .values()
)
