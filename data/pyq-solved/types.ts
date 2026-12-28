export type OptionLetter = "A" | "B" | "C" | "D" | "E"

export type CalloutType =
  | "IMPORTANT FOR BPSC"
  | "EXAM TRAP"
  | "REMEMBER"
  | "CURRENT AFFAIRS UPDATE"
  | "FACT-CHECK / KEY QUALIFICATION"
  | "DELETED BY BPSC"

export type DiagramType =
  | "hdi"
  | "ai-governance"
  | "akashteer"
  | "indus"
  | "cpm"
  | "plfs"
  | "bihar-economy"
  | "panchayati-raj"
  | "seventh-schedule"
  | "parliament-procedure"
  | "hormuz-flow"
  | "strait-vs-isthmus"
  | "panch-prayag"
  | "energy-conservation"
  | "cell-membrane"
  | "xylem-phloem"
  | "fruit-structure"

export interface SolvedOption {
  letter: OptionLetter
  text: string
}

export interface SolvedTable {
  caption?: string
  headers: string[]
  rows: string[][]
}

export interface SolvedOptionAnalysis {
  letter: string
  label?: string
  verdict: "correct" | "incorrect" | "caution" | "deleted"
  text: string
}

export interface SolvedCallout {
  type: CalloutType
  text: string
}

export interface SolvedContentSection {
  heading?: string
  paragraphs?: string[]
  bullets?: string[]
  numbered?: string[]
  formula?: string
  flowSteps?: string[]
  tables?: SolvedTable[]
}

export interface ProbableMcq {
  question: string
  options: SolvedOption[]
  correctLetter: OptionLetter
  explanation: string
}

export interface SolvedQuestion {
  number: number
  title: string
  section: string
  sectionCode: string
  questionText: string
  statements?: string[]
  listMatch?: {
    list1Title: string
    list1Items: string[]
    list2Title: string
    list2Items: string[]
    promptAfter?: string
  }
  options: SolvedOption[]
  correctAnswer: OptionLetter | "DELETED"
  correctAnswerDisplay: string
  hasCaution?: boolean
  cautionNote?: string
  isDeleted?: boolean
  conceptSections: SolvedContentSection[]
  optionAnalysis: SolvedOptionAnalysis[]
  optionAnalysisHeading?: string
  relatedFactsSections?: SolvedContentSection[]
  callouts?: SolvedCallout[]
  diagram?: {
    type: DiagramType
    title: string
    caption?: string
  }
  probableMcq?: ProbableMcq
  quickRevTopic: string
  quickRevNote?: string
}

export interface SolvedPaperMeta {
  slug: string
  title: string
  shortTitle: string
  subtitle: string
  examName: string
  year: number
  stage: string
  totalTargetQuestions: number
  batchesLoaded: number[]
  lastUpdated: string
  quickRevFootnotes: string[]
}
