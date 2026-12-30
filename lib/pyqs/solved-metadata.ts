import { prisma } from "@/lib/prisma"
import { SOLVED_PAPERS_REGISTRY, type SolvedPaperEntry } from "@/lib/pyqs/solved-papers"

export interface SolvedPaperMetaRecord {
  slug: string
  exam: string
  stage: string
  year: number
  title: string
  shortTitle: string
  description: string | null
  languages: string[]
  questionCount: number
  sourceType: "OFFICIAL" | "MEMORY_BASED"
  answerKeyStatus: "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
  r2Key: string | null
  r2KeyHi: string | null
  r2PdfKey: string | null
  contentVersion: number
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED"
  updatedAt: Date
  fromFallback: boolean
}

function entryToFallbackRecord(entry: SolvedPaperEntry): SolvedPaperMetaRecord {
  return {
    slug: entry.slug,
    exam: entry.examSlug,
    stage: entry.stage.toUpperCase(),
    year: entry.year,
    title: entry.title,
    shortTitle: entry.shortTitle,
    description: entry.description,
    languages: ["en"],
    questionCount: entry.questionCount,
    sourceType: "OFFICIAL",
    answerKeyStatus: entry.slug.startsWith("69th") ? "FINAL" : "PROVISIONAL",
    r2Key: null,
    r2KeyHi: null,
    r2PdfKey: null,
    contentVersion: 1,
    status: "PUBLISHED",
    updatedAt: new Date(0),
    fromFallback: true,
  }
}

export function isPaperHindiEnabled(record: Pick<SolvedPaperMetaRecord, "languages" | "r2KeyHi">): boolean {
  return record.languages.includes("hi") && Boolean(record.r2KeyHi)
}

export function toSolvedPaperEntry(record: SolvedPaperMetaRecord): SolvedPaperEntry {
  const legacy = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === record.slug)
  const examSlug = record.exam.trim().toLowerCase()
  const examName = legacy?.examName || examSlug.toUpperCase()
  return {
    slug: record.slug,
    examSlug,
    examName,
    year: record.year,
    stage: record.stage.toUpperCase(),
    title: record.title,
    shortTitle: record.shortTitle,
    description:
      record.description ||
      legacy?.description ||
      `${record.title} — ${record.questionCount} questions with detailed explanations.`,
    href: `/pyqs/${record.slug}`,
    answerKeyHref: `/pyqs/${record.slug}#quick-revision-key`,
    pdfDownloadUrl: legacy?.pdfDownloadUrl || `/api/pyqs/solved/${record.slug}/pdf`,
    questionCount: record.questionCount,
    badgeLabel: legacy?.badgeLabel || `${examName} ${record.stage.toUpperCase()} · Solved`,
    isFree: true,
  }
}

/**
 * True only when the SolvedPaper table itself has not been migrated yet
 * (Prisma P2021 / PostgreSQL 42P01 undefined_table).
 */
export function isSolvedPaperTableMissingError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false
  const e = err as { code?: unknown; message?: unknown; meta?: { code?: unknown } }
  if (e.code === "P2021" || e.code === "42P01" || e.meta?.code === "42P01") return true
  const msg = typeof e.message === "string" ? e.message : ""
  return /table\s+`?public\.SolvedPaper`?\s+does not exist/i.test(msg) || /relation\s+"SolvedPaper"\s+does not exist/i.test(msg)
}

function isProductionBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build"
}

function mapDbRow(row: any): SolvedPaperMetaRecord {
  return {
    slug: row.slug,
    exam: row.exam,
    stage: row.stage,
    year: row.year,
    title: row.title,
    shortTitle: row.shortTitle,
    description: row.description ?? null,
    languages: Array.isArray(row.languages) && row.languages.length > 0 ? row.languages : ["en"],
    questionCount: row.questionCount,
    sourceType: row.sourceType,
    answerKeyStatus: row.answerKeyStatus,
    r2Key: row.r2Key ?? null,
    r2KeyHi: row.r2KeyHi ?? null,
    r2PdfKey: row.r2PdfKey ?? null,
    contentVersion: row.contentVersion ?? 1,
    status: row.status,
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt : new Date(row.updatedAt),
    fromFallback: false,
  }
}

/**
 * Look up a solved paper metadata row by slug.
 * - If DB returns a row (PUBLISHED, DRAFT, or ARCHIVED), returns that exact row
 *   so callers return 404 for DRAFT/ARCHIVED and NEVER leak unpublished papers via fallback.
 * - Falls back to SOLVED_PAPERS_REGISTRY ONLY when:
 *     (a) the SolvedPaper table is missing (P2021 / 42P01), or
 *     (b) a DB failure occurs during `next build` (phase-production-build).
 * - Rethrows all other runtime DB errors (timeouts, connection drops, pool exhaustion)
 *   so Next.js returns 5xx instead of a stale 200 or transient 404.
 */
export async function findSolvedPaperMeta(slug: string): Promise<SolvedPaperMetaRecord | null> {
  const normalized = slug.trim().toLowerCase()
  try {
    const row = await prisma.solvedPaper.findUnique({ where: { slug: normalized } })
    if (row) return mapDbRow(row)
    const legacy = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === normalized)
    return legacy ? entryToFallbackRecord(legacy) : null
  } catch (err) {
    if (isSolvedPaperTableMissingError(err) || isProductionBuildPhase()) {
      const msg = err instanceof Error ? err.message : String(err)
      console.warn(`[solved-metadata] Table missing/build-phase fallback for "${normalized}": ${msg.slice(0, 140)}`)
      const legacy = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === normalized)
      return legacy ? entryToFallbackRecord(legacy) : null
    }
    throw err
  }
}

/**
 * List PUBLISHED solved papers for hubs, archives, and sitemap.
 * - Never lists DRAFT or ARCHIVED papers: if rows exist in the table but none are PUBLISHED,
 *   returns [] (does NOT fall back to the registry).
 * - Only falls back to SOLVED_PAPERS_REGISTRY when:
 *     (a) the SolvedPaper table is empty (0 total rows before initial publish),
 *     (b) the SolvedPaper table is missing (P2021 / 42P01), or
 *     (c) a DB failure occurs during `next build` (phase-production-build).
 * - Rethrows all other runtime DB errors so sitemap/hubs return 5xx instead of silently
 *   dropping published papers.
 */
export async function listPublishedSolvedPapers(exam?: string): Promise<SolvedPaperMetaRecord[]> {
  const examFilter = exam?.trim().toLowerCase()
  try {
    const rows = await prisma.solvedPaper.findMany({
      where: {
        status: "PUBLISHED",
        ...(examFilter ? { exam: examFilter } : {}),
      },
      orderBy: [{ year: "desc" }, { updatedAt: "desc" }],
    })
    if (rows.length > 0) {
      return rows.map(mapDbRow)
    }
    // Check whether the table is truly empty vs having only DRAFT/ARCHIVED rows.
    const totalCount = await prisma.solvedPaper.count(
      examFilter ? { where: { exam: examFilter } } : undefined
    )
    if (totalCount > 0) {
      return []
    }
    return SOLVED_PAPERS_REGISTRY.filter(
      (e) => !examFilter || e.examSlug.toLowerCase() === examFilter
    ).map(entryToFallbackRecord)
  } catch (err) {
    if (isSolvedPaperTableMissingError(err) || isProductionBuildPhase()) {
      const msg = err instanceof Error ? err.message : String(err)
      console.warn(`[solved-metadata] Table missing/build-phase fallback for listPublishedSolvedPapers: ${msg.slice(0, 140)}`)
      return SOLVED_PAPERS_REGISTRY.filter(
        (e) => !examFilter || e.examSlug.toLowerCase() === examFilter
      ).map(entryToFallbackRecord)
    }
    throw err
  }
}
