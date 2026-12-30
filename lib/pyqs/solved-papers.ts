/**
 * Canonical registry of interactive solved PYQ papers and helpers to merge
 * them with DB-backed question-paper rows into one card per (exam + year + stage).
 *
 * Pure module (no React / Prisma / Node imports) so both web and tests can use it.
 */

export interface SolvedPaperEntry {
  slug: string
  examSlug: string
  examName: string
  year: number
  stage: string
  title: string
  shortTitle: string
  description: string
  href: string
  answerKeyHref: string
  pdfDownloadUrl: string
  questionCount: number
  badgeLabel: string
  isFree: boolean
  answerKeyStatus?: "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
}

export const SOLVED_PAPERS_REGISTRY: SolvedPaperEntry[] = [
  {
    slug: "71st-bpsc-prelims-solved",
    examSlug: "bpsc",
    examName: "BPSC",
    year: 2025,
    stage: "PRELIMS",
    title: "71st BPSC Prelims — Complete Solved Question Paper",
    shortTitle: "71st BPSC Prelims",
    description:
      "All 150 questions complete (Set H · Q1–Q150): interactive MCQs, structured explanations, tables, diagrams, option-wise analysis & downloadable PDF.",
    href: "/pyqs/71st-bpsc-prelims-solved",
    answerKeyHref: "/pyqs/71st-bpsc-prelims-solved#quick-revision-key",
    pdfDownloadUrl: "/api/pyqs/solved/71st-bpsc-prelims-solved/pdf",
    questionCount: 150,
    badgeLabel: "BPSC Prelims · Solved",
    isFree: true,
  },
  {
    slug: "70th-bpsc-prelims-solved",
    examSlug: "bpsc",
    examName: "BPSC",
    year: 2024,
    stage: "PRELIMS",
    title: "70th BPSC Prelims — Complete Solved Question Paper",
    shortTitle: "70th BPSC Prelims",
    description:
      "Complete 150 questions (Batches 1–6): interactive MCQs, structured concept explanations, tables, flowcharts, option-wise analysis & downloadable PDF.",
    href: "/pyqs/70th-bpsc-prelims-solved",
    answerKeyHref: "/pyqs/70th-bpsc-prelims-solved#quick-revision-key",
    pdfDownloadUrl: "/api/pyqs/solved/70th-bpsc-prelims-solved/pdf",
    questionCount: 150,
    badgeLabel: "70th BPSC Prelims · Solved",
    isFree: true,
  },
  {
    slug: "69th-bpsc-prelims-solved",
    examSlug: "bpsc",
    examName: "BPSC",
    year: 2023,
    stage: "PRELIMS",
    title: "69th BPSC Prelims — Complete Solved Question Paper",
    shortTitle: "69th BPSC Prelims (Series A)",
    description:
      "All 150 questions (Series A · Q1–Q150): interactive MCQs, structured explanations, deleted-question alerts (Q33 & Q122), answer key table & downloadable PDF.",
    href: "/pyqs/69th-bpsc-prelims-solved",
    answerKeyHref: "/pyqs/69th-bpsc-prelims-solved#quick-revision-key",
    pdfDownloadUrl: "/api/pyqs/solved/69th-bpsc-prelims-solved/pdf?set=a",
    questionCount: 150,
    badgeLabel: "69th BPSC Prelims · Series A",
    isFree: true,
  },
  {
    slug: "68th-bpsc-prelims-solved",
    examSlug: "bpsc",
    examName: "BPSC",
    year: 2023,
    stage: "PRELIMS",
    title: "68th BPSC Prelims — Complete Solved Question Paper",
    shortTitle: "68th BPSC Prelims (Series B)",
    description:
      "All 150 questions complete (Series B · Q1–Q150): 5-option (A–E) interactive MCQs, conceptual foundations, tables, option-wise analysis, Bihar Special links, deleted-question alert (Q52), answer-key audits & probable questions.",
    href: "/pyqs/68th-bpsc-prelims-solved",
    answerKeyHref: "/pyqs/68th-bpsc-prelims-solved#quick-revision-key",
    pdfDownloadUrl: "/api/pyqs/solved/68th-bpsc-prelims-solved/pdf?set=b",
    questionCount: 150,
    badgeLabel: "68th BPSC Prelims · Series B",
    isFree: true,
  },
  {
    slug: "67th-bpsc-prelims-solved",
    examSlug: "bpsc",
    examName: "BPSC",
    year: 2022,
    stage: "PRELIMS",
    title: "67th BPSC Prelims — Complete Solved Question Paper (150 Questions)",
    shortTitle: "67th BPSC Prelims",
    description:
      "All 150 questions complete with interactive MCQs (Q61–Q150 Series D), expanded explanations, comparison tables, key qualifications, answer key & PDF support.",
    href: "/pyqs/67th-bpsc-prelims-solved",
    answerKeyHref: "/pyqs/67th-bpsc-prelims-solved#quick-revision-key",
    pdfDownloadUrl: "/api/pyqs/solved/67th-bpsc-prelims-solved/pdf",
    questionCount: 150,
    badgeLabel: "67th BPSC Prelims · Solved",
    isFree: true,
  },
  {
    slug: "66th-bpsc-prelims-solved",
    examSlug: "bpsc",
    examName: "BPSC",
    year: 2020,
    stage: "PRELIMS",
    title: "66th BPSC Prelims — Complete Solved Question Paper (150 Questions)",
    shortTitle: "66th BPSC Prelims (Series A)",
    description:
      "All 150 questions complete (Series A · Q1–Q150): 5-option (A–E) interactive MCQs, expanded explanations, structured comparison tables, Unicode math solutions, disputed-answer notes & downloadable PDF.",
    href: "/pyqs/66th-bpsc-prelims-solved",
    answerKeyHref: "/pyqs/66th-bpsc-prelims-solved#quick-revision-key",
    pdfDownloadUrl: "/api/pyqs/solved/66th-bpsc-prelims-solved/pdf?set=a",
    questionCount: 150,
    badgeLabel: "66th BPSC Prelims · Series A",
    isFree: true,
    answerKeyStatus: "UNOFFICIAL",
  },
]

function normalizeToken(value?: string | null): string {
  return (value || "").trim().toLowerCase()
}

function getExamFamily(nameOrSlug?: string | null): string {
  const norm = normalizeToken(nameOrSlug)
  if (!norm) return ""
  if (norm.includes("bpsc") || norm.includes("bihar-pcs") || norm.includes("bihar-psc")) return "bpsc"
  if (norm.includes("upsc")) return "upsc"
  if (norm.includes("ssc")) return "ssc"
  return norm.replace(/[^a-z0-9]+/g, "-")
}

function getBpscEdition(text?: string | null): string | null {
  const match = normalizeToken(text).match(/\b(6[0-9]|7[0-9]|8[0-9])(?:st|nd|rd|th)\b/)
  return match ? match[1] : null
}

/**
 * Matches a DB PyqPaper row against the solved papers registry.
 * Checks exam family + stage, and prefers explicit edition (e.g. "70th" / "71st")
 * before falling back to exam year so re-exams/mismatched years never duplicate.
 */
export function findMatchingSolvedPaper(paper: {
  title?: string | null
  slug?: string | null
  year?: number | null
  stage?: string | null
  category?: { name?: string | null; slug?: string | null } | null
}, entries: SolvedPaperEntry[] = SOLVED_PAPERS_REGISTRY): SolvedPaperEntry | null {
  const paperFamily = getExamFamily(paper.category?.slug || paper.category?.name || paper.title)
  const paperStage = normalizeToken(paper.stage)
  const paperEdition = getBpscEdition(`${paper.title || ""} ${paper.slug || ""}`)

  for (const entry of entries) {
    const entryFamily = getExamFamily(entry.examSlug)
    if (paperFamily !== entryFamily) continue
    if (paperStage && normalizeToken(entry.stage) !== paperStage) continue

    const entryEdition = getBpscEdition(`${entry.title} ${entry.slug}`)
    if (paperEdition && entryEdition) {
      if (paperEdition === entryEdition) return entry
      continue
    }

    if (paper.year && paper.year === entry.year) {
      return entry
    }
  }

  return null
}

export interface MergedPyqCardItem<TPaper> {
  key: string
  paper: TPaper | null
  solved: SolvedPaperEntry | null
  year: number
  examName: string
  examSlug: string
  stage: string
  title: string
}

/**
 * Merges DB-backed PYQ papers with the solved papers registry into a single
 * deduplicated list (one card per exam + year/edition).
 * Papers without a solution keep their PDF actions; solved entries without a DB
 * paper keep their View Solutions / Quick Revision Key actions.
 */
export function mergePyqPapersWithSolved<
  TPaper extends {
    id: string
    title: string
    slug: string
    year: number
    stage: string
    downloadCount?: number
    createdAt?: string | Date
    category: { name: string; slug: string; badgeColor?: string | null }
  },
>(
  papers: TPaper[],
  options?: {
    selectedCategory?: string
    selectedStage?: string
    search?: string
    selectedAccess?: string
    sortBy?: "year" | "downloads" | "recent"
    solvedEntries?: SolvedPaperEntry[]
  }
): MergedPyqCardItem<TPaper>[] {
  const entries = options?.solvedEntries ?? SOLVED_PAPERS_REGISTRY
  const matchedSolvedSlugs = new Set<string>()
  const merged: MergedPyqCardItem<TPaper>[] = []

  for (const paper of papers) {
    const solved = findMatchingSolvedPaper(paper, entries)
    if (solved) matchedSolvedSlugs.add(solved.slug)

    merged.push({
      key: solved ? `merged-${solved.slug}-${paper.id}` : `paper-${paper.id}`,
      paper,
      solved,
      year: paper.year,
      examName: paper.category.name,
      examSlug: paper.category.slug,
      stage: paper.stage,
      title: paper.title,
    })
  }

  // Append any solved paper entries that had no matching DB paper
  const query = normalizeToken(options?.search)
  const selectedCategory = options?.selectedCategory || "ALL"
  const selectedStage = options?.selectedStage || "ALL"
  const selectedAccess = options?.selectedAccess || "ALL"

  for (const entry of entries) {
    if (matchedSolvedSlugs.has(entry.slug)) continue

    const matchesCategory =
      selectedCategory === "ALL" ||
      getExamFamily(selectedCategory) === getExamFamily(entry.examSlug)
    const matchesStage =
      selectedStage === "ALL" || normalizeToken(selectedStage) === normalizeToken(entry.stage)
    const matchesAccess = selectedAccess === "ALL" || (selectedAccess === "FREE" && entry.isFree)
    const matchesSearch =
      !query ||
      normalizeToken(entry.title).includes(query) ||
      normalizeToken(entry.examName).includes(query) ||
      String(entry.year).includes(query) ||
      normalizeToken(entry.description).includes(query)

    if (matchesCategory && matchesStage && matchesAccess && matchesSearch) {
      merged.push({
        key: `solved-${entry.slug}`,
        paper: null,
        solved: entry,
        year: entry.year,
        examName: entry.examName,
        examSlug: entry.examSlug,
        stage: entry.stage,
        title: entry.title,
      })
    }
  }

  const sortBy = options?.sortBy || "year"
  merged.sort((a, b) => {
    if (sortBy === "year") return b.year - a.year
    if (sortBy === "downloads") return (b.paper?.downloadCount || 0) - (a.paper?.downloadCount || 0)
    const aTime = a.paper?.createdAt ? new Date(a.paper.createdAt).getTime() : 0
    const bTime = b.paper?.createdAt ? new Date(b.paper.createdAt).getTime() : 0
    return bTime - aTime
  })

  return merged
}
