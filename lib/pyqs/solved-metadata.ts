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
 * - If DB is reachable and returns a row (PUBLISHED, DRAFT, or ARCHIVED), returns that exact row
 *   so callers return 404 for DRAFT/ARCHIVED and NEVER leak unpublished papers via fallback.
 * - Only falls back to SOLVED_PAPERS_REGISTRY when the DB table is absent/unreachable (e.g. build time).
 */
export async function findSolvedPaperMeta(slug: string): Promise<SolvedPaperMetaRecord | null> {
  const normalized = slug.trim().toLowerCase()
  try {
    const row = await prisma.solvedPaper.findUnique({ where: { slug: normalized } })
    if (row) return mapDbRow(row)
    // DB table exists and is reachable, check fallback only for the 5 legacy papers not yet migrated
    const legacy = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === normalized)
    return legacy ? entryToFallbackRecord(legacy) : null
  } catch (err) {
    // Expected during build time or before the SolvedPaper migration is applied.
    const msg = err instanceof Error ? err.message : String(err)
    console.warn(`[solved-metadata] DB unavailable for "${normalized}", using local registry fallback: ${msg.slice(0, 140)}`)
    const legacy = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === normalized)
    return legacy ? entryToFallbackRecord(legacy) : null
  }
}

/**
 * List PUBLISHED solved papers for hubs, archives, and sitemap.
 * Falls back cleanly to SOLVED_PAPERS_REGISTRY if the metadata table isn't live yet.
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
    // Table exists but empty (before initial publish) — keep 67th–71st live from registry.
    return SOLVED_PAPERS_REGISTRY.filter(
      (e) => !examFilter || e.examSlug.toLowerCase() === examFilter
    ).map(entryToFallbackRecord)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.warn(`[solved-metadata] DB unavailable for listPublishedSolvedPapers, using local registry fallback: ${msg.slice(0, 140)}`)
    return SOLVED_PAPERS_REGISTRY.filter(
      (e) => !examFilter || e.examSlug.toLowerCase() === examFilter
    ).map(entryToFallbackRecord)
  }
}
