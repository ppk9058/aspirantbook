import bpscClassifications from "./taxonomy/classifications/bpsc.json"
import { isPaperHindiEnabled, listPublishedSolvedPapers } from "./solved-metadata"
import {
  loadSolvedPaperForRender,
  type SingleLangQuestion,
  type SingleLangSolvedPaper,
} from "./solved-paper-loader"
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
  answerKeyStatus: "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
  number: number
  subject: string
  subjectSlug: string
  topic: string
  topicSlug: string
  subTopic: string | null
  subTopicSlug: string | null
  chipLabel: string
  chipSlug: string
  passage?: SingleLangSolvedPaper["passages"][number]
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

/**
 * Kill switch for Browse by Subject, the year-wise solved papers table, and
 * /pyqs/[examId]/subject/** routes.
 *
 * Stays off: with the fixes below the 512 MB / 0.5 CPU benchmark still timed
 * out /api/ping once under 95 concurrent cold URLs (5.0s client timeout), so
 * the "no ping > 5s" re-enable criterion is not met. Keep disabled until the
 * subject/topic HTML payload is reduced and the identical benchmark passes.
 */
export const PYQS_BROWSE_BY_SUBJECT_ENABLED = false

const indexCache = new Map<string, ExamSolvedIndex>()

/** Clears the in-memory exam subject index cache (one exam, or all exams). */
export function clearExamSolvedIndexCache(examSlug?: string): void {
  if (examSlug) {
    indexCache.delete(examSlug.trim().toLowerCase())
    return
  }
  indexCache.clear()
}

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
export interface SubjectIndexDeps {
  listPublished?: typeof listPublishedSolvedPapers
  loadPaper?: typeof loadSolvedPaperForRender
}

async function resolveExamSolvedIndex(
  examSlugRaw: string,
  deps?: SubjectIndexDeps
): Promise<ExamSolvedIndex | null> {
  const examSlug = examSlugRaw.trim().toLowerCase()
  const taxonomy = getExamTaxonomy(examSlug)
  if (!taxonomy) return null

  const listFn = deps?.listPublished ?? listPublishedSolvedPapers
  const loadFn = deps?.loadPaper ?? loadSolvedPaperForRender

  const published = await listFn(examSlug)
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

  // Fail loud if any published paper cannot be loaded so we NEVER cache a partial
  // index and Next.js keeps serving the last good ISR page.
  const loadedPairs = await Promise.all(
    published.map(async (meta) => {
      const paper = await loadFn({
        slug: meta.slug,
        lang: "en",
        r2Key: meta.r2Key,
        r2KeyHi: meta.r2KeyHi,
      })
      if (!paper || paper.questions.length === 0) {
        throw new Error(
          `[subject-index] Solved paper payload unavailable for "${meta.slug}" (refusing to cache partial index).`
        )
      }
      return { meta, paper }
    })
  )

  for (const { meta, paper } of loadedPairs) {
    const solvedCount = paper.questions.length
    const hasHindi = isPaperHindiEnabled(meta)
    const passageById = new Map((paper.passages || []).map((p) => [p.id, p]))
    papers.push({
      slug: meta.slug,
      title: meta.title,
      shortTitle: meta.shortTitle,
      year: meta.year,
      solvedCount,
      totalCount: Math.max(solvedCount, meta.questionCount),
      answerKeyStatus: meta.answerKeyStatus,
      hasEnglish: solvedCount > 0,
      hasHindi,
      englishHref: `/pyqs/${meta.slug}`,
      hindiHref: hasHindi ? `/pyqs/${meta.slug}/hi` : null,
      pdfHref: getPaperPdfHref(meta.slug, meta.r2PdfKey),
    })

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
      const passage = q.passageId ? passageById.get(q.passageId) : undefined

      totalQuestions += 1
      questionsBySubject[taxSubj.slug].push({
        paperSlug: meta.slug,
        paperTitle: meta.title,
        paperShortTitle: meta.shortTitle,
        year: meta.year,
        answerKeyStatus: meta.answerKeyStatus,
        number: q.number,
        subject: taxSubj.name,
        subjectSlug: taxSubj.slug,
        topic: cls.topic,
        topicSlug,
        subTopic: cls.subTopic ?? null,
        subTopicSlug,
        chipLabel,
        chipSlug,
        ...(passage ? { passage } : {}),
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

const inflightIndexResolutions = new Map<string, Promise<ExamSolvedIndex | null>>()

/**
 * Deduplicates concurrent cold index builds per exam. Without this, every
 * concurrent SSR request (e.g. crawlers hitting all subject/topic URLs at once)
 * runs its own list + 6-paper load + 900-question index build, exhausting the
 * Node heap and blocking /api/ping.
 */
export async function getExamSolvedIndex(
  examSlugRaw: string,
  deps?: SubjectIndexDeps
): Promise<ExamSolvedIndex | null> {
  const examSlug = examSlugRaw.trim().toLowerCase()
  if (deps) {
    return resolveExamSolvedIndex(examSlug, deps)
  }
  const existing = inflightIndexResolutions.get(examSlug)
  if (existing) return existing
  const pending = resolveExamSolvedIndex(examSlug)
  inflightIndexResolutions.set(examSlug, pending)
  const cleanup = () => {
    if (inflightIndexResolutions.get(examSlug) === pending) {
      inflightIndexResolutions.delete(examSlug)
    }
  }
  pending.then(cleanup, cleanup)
  return pending
}

export interface StaticSubjectRouteParams {
  subjects: Array<{ examId: string; subject: string }>
  topics: Array<{ examId: string; subject: string; topic: string }>
}

/**
 * Offline (DB-free) list of all subject/topic routes derived from the exam
 * taxonomy + classifications. Used by generateStaticParams so subject/topic
 * pages are prerendered at build time instead of cold-rendering in bursts.
 */
export function getStaticSubjectRouteParams(examSlugRaw = "bpsc"): StaticSubjectRouteParams {
  const examSlug = examSlugRaw.trim().toLowerCase()
  const taxonomy = getExamTaxonomy(examSlug)
  if (!taxonomy) return { subjects: [], topics: [] }

  const subjects = taxonomy.subjects.map((s) => ({ examId: examSlug, subject: s.slug }))
  const chipsBySubject = new Map<string, Set<string>>()
  for (const s of taxonomy.subjects) chipsBySubject.set(s.slug, new Set())

  const classMap = CLASSIFICATION_FALLBACKS[examSlug] ?? {}
  for (const qMap of Object.values(classMap)) {
    for (const entry of Object.values(qMap)) {
      const subjectName = entry.subject?.trim()
      if (!subjectName || subjectName.toLowerCase() === "uncategorised") continue
      const taxSubj = taxonomy.subjects.find(
        (s) =>
          s.name.toLowerCase() === subjectName.toLowerCase() ||
          s.slug === slugifyTaxonomyName(subjectName)
      )
      if (!taxSubj) continue
      const label =
        taxSubj.chipField === "subTopic"
          ? entry.subTopic?.trim() || entry.topic
          : entry.topic
      if (!label?.trim()) continue
      chipsBySubject.get(taxSubj.slug)!.add(slugifyTaxonomyName(label))
    }
  }

  const topics: StaticSubjectRouteParams["topics"] = []
  for (const s of taxonomy.subjects) {
    for (const topic of chipsBySubject.get(s.slug)!) {
      topics.push({ examId: examSlug, subject: s.slug, topic })
    }
  }
  return { subjects, topics }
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
