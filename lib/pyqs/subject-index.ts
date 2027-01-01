import bpscClassifications from "./taxonomy/classifications/bpsc.json"
import { isPaperHindiEnabled, listPublishedSolvedPapers } from "./solved-metadata"
import { loadSolvedPaperForRender, type SingleLangQuestion } from "./solved-paper-loader"
import { SOLVED_PAPERS_REGISTRY } from "./solved-papers"
import { getExamTaxonomy, slugifyTaxonomyName } from "./taxonomy"

type ClassificationEntry = {
  subject: string
  topic: string
  subTopic?: string
}

const CLASSIFICATION_FALLBACKS: Record<string, Record<string, Record<string, ClassificationEntry>>> = {
  bpsc: bpscClassifications as Record<string, Record<string, ClassificationEntry>>,
}

export interface SolvedPaperTableRow {
  slug: string
  title: string
  shortTitle: string
  year: number
  solvedCount: number
  totalCount: number
  answerKeyStatus: "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
  hasEnglish: boolean
  hasHindi: boolean
  englishHref: string
  hindiHref: string | null
  pdfHref: string | null
}

export interface SubjectChipSummary {
  slug: string
  name: string
  count: number
}

export interface SubjectCardSummary {
  slug: string
  name: string
  chipField: "topic" | "subTopic"
  count: number
  chips: SubjectChipSummary[]
}

export interface IndexedQuestionItem {
  paperSlug: string
  paperTitle: string
  paperShortTitle: string
  year: number
  number: number
  subject: string
  subjectSlug: string
  topic: string
  topicSlug: string
  subTopic: string | null
  subTopicSlug: string | null
  chipLabel: string
  chipSlug: string
  question: SingleLangQuestion
}

export interface ExamSolvedIndex {
  examSlug: string
  examName: string
  signature: string
  totalQuestions: number
  papers: SolvedPaperTableRow[]
  subjects: SubjectCardSummary[]
  questionsBySubject: Record<string, IndexedQuestionItem[]>
}

const indexCache = new Map<string, ExamSolvedIndex>()

function resolveClassification(
  examSlug: string,
  paperSlug: string,
  q: SingleLangQuestion & { subject?: string; topic?: string; subTopic?: string }
): ClassificationEntry | null {
  if (q.subject && q.subject.trim()) {
    return {
      subject: q.subject.trim(),
      topic: q.topic?.trim() || "Uncategorised",
      ...(q.subTopic?.trim() ? { subTopic: q.subTopic.trim() } : {}),
    }
  }
  const paperMap = CLASSIFICATION_FALLBACKS[examSlug]?.[paperSlug]
  return paperMap?.[String(q.number)] ?? null
}

function getPaperPdfHref(slug: string, r2PdfKey: string | null): string | null {
  if (r2PdfKey) return `/api/pyqs/solved/${slug}/pdf`
  const reg = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === slug)
  return reg?.pdfDownloadUrl || null
}

/**
 * Builds (and caches in memory by published-paper signature) the year-wise
 * solved paper table and Browse-by-Subject index strictly from currently
 * published solved papers. Publishing or unpublishing changes the signature
 * and refreshes the index automatically with no deploy or extra DB load.
 */
export async function getExamSolvedIndex(examSlugRaw: string): Promise<ExamSolvedIndex | null> {
  const examSlug = examSlugRaw.trim().toLowerCase()
  const taxonomy = getExamTaxonomy(examSlug)
  if (!taxonomy) return null

  const published = await listPublishedSolvedPapers(examSlug)
  const signature = published
    .map((p) => `${p.slug}:${p.contentVersion}:${p.updatedAt.getTime()}:${p.languages.join(",")}:${p.r2PdfKey || ""}`)
    .sort()
    .join("|")

  const cached = indexCache.get(examSlug)
  if (cached && cached.signature === signature) {
    return cached
  }

  const papers: SolvedPaperTableRow[] = []
  const questionsBySubject: Record<string, IndexedQuestionItem[]> = {}
  const chipCountsBySubject = new Map<string, Map<string, { name: string; count: number }>>()
  const subjectNames = new Map<string, { name: string; chipField: "topic" | "subTopic" }>()

  for (const s of taxonomy.subjects) {
    subjectNames.set(s.slug, { name: s.name, chipField: s.chipField })
    chipCountsBySubject.set(s.slug, new Map())
    questionsBySubject[s.slug] = []
  }

  let totalQuestions = 0

  const loadedPairs = await Promise.all(
    published.map(async (meta) => {
      try {
        const paper = await loadSolvedPaperForRender({
          slug: meta.slug,
          lang: "en",
          r2Key: meta.r2Key,
          r2KeyHi: meta.r2KeyHi,
        })
        return { meta, paper }
      } catch (err) {
        console.warn(`[subject-index] Skipping unavailable paper "${meta.slug}":`, err)
        return { meta, paper: null }
      }
    })
  )

  for (const { meta, paper } of loadedPairs) {
    const solvedCount = paper?.questions.length ?? meta.questionCount
    const hasHindi = isPaperHindiEnabled(meta)
    papers.push({
      slug: meta.slug,
      title: meta.title,
      shortTitle: meta.shortTitle,
      year: meta.year,
      solvedCount,
      totalCount: Math.max(solvedCount, meta.questionCount),
      answerKeyStatus: meta.answerKeyStatus,
      hasEnglish: Boolean(paper && paper.questions.length > 0),
      hasHindi,
      englishHref: `/pyqs/${meta.slug}`,
      hindiHref: hasHindi ? `/pyqs/${meta.slug}/hi` : null,
      pdfHref: getPaperPdfHref(meta.slug, meta.r2PdfKey),
    })

    if (!paper) continue

    for (const q of paper.questions) {
      const cls = resolveClassification(examSlug, meta.slug, q as any)
      if (!cls || cls.subject.toLowerCase() === "uncategorised") continue

      const taxSubj = taxonomy.subjects.find(
        (s) => s.name.toLowerCase() === cls.subject.toLowerCase() || s.slug === slugifyTaxonomyName(cls.subject)
      )
      if (!taxSubj) continue

      const useSubTopic = taxSubj.chipField === "subTopic"
      const chipLabel = useSubTopic
        ? (cls.subTopic?.trim() || cls.topic)
        : cls.topic
      const chipSlug = slugifyTaxonomyName(chipLabel)
      const topicSlug = slugifyTaxonomyName(cls.topic)
      const subTopicSlug = cls.subTopic ? slugifyTaxonomyName(cls.subTopic) : null

      totalQuestions += 1
      questionsBySubject[taxSubj.slug].push({
        paperSlug: meta.slug,
        paperTitle: meta.title,
        paperShortTitle: meta.shortTitle,
        year: meta.year,
        number: q.number,
        subject: taxSubj.name,
        subjectSlug: taxSubj.slug,
        topic: cls.topic,
        topicSlug,
        subTopic: cls.subTopic ?? null,
        subTopicSlug,
        chipLabel,
        chipSlug,
        question: q,
      })

      const chipMap = chipCountsBySubject.get(taxSubj.slug)!
      const existing = chipMap.get(chipSlug)
      if (existing) {
        existing.count += 1
      } else {
        chipMap.set(chipSlug, { name: chipLabel, count: 1 })
      }
    }
  }

  papers.sort((a, b) => b.year - a.year || b.slug.localeCompare(a.slug))

  const subjects: SubjectCardSummary[] = taxonomy.subjects
    .map((s) => {
      const items = questionsBySubject[s.slug] || []
      items.sort((a, b) => b.year - a.year || a.number - b.number)
      const chips = Array.from(chipCountsBySubject.get(s.slug)!.entries())
        .filter(([, v]) => v.count > 0)
        .map(([slug, v]) => ({ slug, name: v.name, count: v.count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      return {
        slug: s.slug,
        name: s.name,
        chipField: s.chipField,
        count: items.length,
        chips,
      }
    })
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count)

  const built: ExamSolvedIndex = {
    examSlug,
    examName: taxonomy.examName,
    signature,
    totalQuestions,
    papers,
    subjects,
    questionsBySubject,
  }
  indexCache.set(examSlug, built)
  return built
}

export async function getExamSubjectDetail(
  examSlug: string,
  subjectSlug: string,
  chipSlug?: string
): Promise<{
  index: ExamSolvedIndex
  subject: SubjectCardSummary
  chip: SubjectChipSummary | null
  questions: IndexedQuestionItem[]
} | null> {
  const index = await getExamSolvedIndex(examSlug)
  if (!index) return null
  const subject = index.subjects.find((s) => s.slug === subjectSlug)
  if (!subject) return null
  const allQuestions = index.questionsBySubject[subject.slug] || []
  if (!chipSlug) {
    return { index, subject, chip: null, questions: allQuestions }
  }
  const chip = subject.chips.find((c) => c.slug === chipSlug)
  if (!chip) return null
  const filtered = allQuestions.filter((q) => q.chipSlug === chip.slug)
  return { index, subject, chip, questions: filtered }
}
