import { gunzipSync, gzipSync } from "node:zlib"
import type { SolvedPaperMeta, SolvedQuestion } from "@/data/pyq-solved/types"
import {
  getPrivateObjectBuffer,
  isPrivateStorageConfigured,
} from "@/lib/s3"

export interface SolvedPaperSectionSummary {
  code: string
  title: string
  count: number
  start: number
  end: number
}

export interface SolvedPaperRevisionGroup {
  group: string
  items: { q: string; a: string }[]
}

export interface SolvedPaperPayload {
  meta: SolvedPaperMeta
  questions: SolvedQuestion[]
  sections: SolvedPaperSectionSummary[]
  highPriorityRevision?: SolvedPaperRevisionGroup[]
}

const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour in-memory TTL for R2 payloads
const LOCAL_FALLBACK_TTL_MS = 30 * 1000 // 30s TTL when falling back after an R2 error
const MAX_CACHE_ENTRIES = 25

interface CacheEntry {
  payload: SolvedPaperPayload
  source: "r2" | "local"
  expiresAt: number
}

const memoryCache = new Map<string, CacheEntry>()
const unifiedCache = new Map<string, { paper: SingleLangSolvedPaper; expiresAt: number }>()

/**
 * Canonical private Cloudflare R2 / S3 object key for a solved paper JSON payload.
 * Stored gzip-compressed to cut egress, RAM, and storage by ~80-85%.
 */
export function buildSolvedPaperJsonKey(slug: string): string {
  const safeSlug = slug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "")
  return `pyq-solved/${safeSlug}.json.gz`
}

/**
 * Encode a solved paper payload to a gzipped UTF-8 JSON Buffer.
 */
export function encodeSolvedPaperPayload(payload: SolvedPaperPayload): Buffer {
  const json = JSON.stringify(payload)
  return gzipSync(Buffer.from(json, "utf-8"), { level: 9 })
}

/**
 * Decode a raw or gzipped JSON Buffer into a SolvedPaperPayload.
 * Automatically detects gzip magic bytes (0x1f 0x8b).
 */
export function decodeSolvedPaperPayload(buf: Buffer): SolvedPaperPayload {
  const isGzip = buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b
  const raw = isGzip ? gunzipSync(buf) : buf
  const parsed = JSON.parse(raw.toString("utf-8")) as SolvedPaperPayload
  if (!parsed?.meta?.slug || !Array.isArray(parsed.questions) || !Array.isArray(parsed.sections)) {
    throw new Error("Invalid solved paper payload structure")
  }
  return parsed
}

/**
 * Clear in-memory cache for one slug, or all slugs when omitted.
 * Used by the admin on-demand revalidation endpoint after uploading an R2 fix.
 */
export function clearSolvedPaperCache(slug?: string): void {
  if (slug) {
    memoryCache.delete(slug)
    for (const key of Array.from(unifiedCache.keys())) {
      if (key.startsWith(`${slug}:`)) unifiedCache.delete(key)
    }
    return
  }
  memoryCache.clear()
  unifiedCache.clear()
}

function setUnifiedCache(
  cacheKey: string,
  paper: SingleLangSolvedPaper,
  ttlMs = CACHE_TTL_MS
): void {
  if (unifiedCache.size >= MAX_CACHE_ENTRIES && !unifiedCache.has(cacheKey)) {
    const oldestKey = unifiedCache.keys().next().value
    if (oldestKey) unifiedCache.delete(oldestKey)
  }
  unifiedCache.set(cacheKey, { paper, expiresAt: Date.now() + ttlMs })
}

function setMemoryCache(
  slug: string,
  payload: SolvedPaperPayload,
  source: "r2" | "local",
  ttlMs = CACHE_TTL_MS
): void {
  if (memoryCache.size >= MAX_CACHE_ENTRIES && !memoryCache.has(slug)) {
    const oldestKey = memoryCache.keys().next().value
    if (oldestKey) memoryCache.delete(oldestKey)
  }
  memoryCache.set(slug, {
    payload,
    source,
    expiresAt: Date.now() + ttlMs,
  })
}

/**
 * Lazy local fallback loader for the legacy static TypeScript modules.
 * Keeps existing papers 100% available before their JSON is uploaded to R2.
 * Future papers uploaded directly to R2 need ZERO entries here.
 */
async function loadLocalFallback(slug: string): Promise<SolvedPaperPayload | null> {
  switch (slug) {
    case "66th-bpsc-prelims-solved": {
      const m = await import("@/data/pyq-solved/bpsc-66th")
      return {
        meta: m.BPSC_66TH_META,
        questions: m.BPSC_66TH_QUESTIONS,
        sections: m.BPSC_66TH_SECTIONS,
      }
    }
    case "67th-bpsc-prelims-solved": {
      const m = await import("@/data/pyq-solved/bpsc-67th")
      return {
        meta: m.BPSC_67TH_META,
        questions: m.BPSC_67TH_QUESTIONS,
        sections: m.BPSC_67TH_SECTIONS,
      }
    }
    case "68th-bpsc-prelims-solved": {
      const m = await import("@/data/pyq-solved/bpsc-68th")
      return {
        meta: m.BPSC_68TH_META,
        questions: m.BPSC_68TH_QUESTIONS,
        sections: m.BPSC_68TH_SECTIONS,
        highPriorityRevision: m.BPSC_68TH_HIGH_PRIORITY_REVISION,
      }
    }
    case "69th-bpsc-prelims-solved": {
      const m = await import("@/data/pyq-solved/bpsc-69th")
      return {
        meta: m.BPSC_69TH_META,
        questions: m.BPSC_69TH_QUESTIONS,
        sections: m.BPSC_69TH_SECTIONS,
      }
    }
    case "70th-bpsc-prelims-solved": {
      const m = await import("@/data/pyq-solved/bpsc-70th")
      return {
        meta: m.BPSC_70TH_META,
        questions: m.BPSC_70TH_QUESTIONS,
        sections: m.BPSC_70TH_SECTIONS,
        highPriorityRevision: m.BPSC_70TH_HIGH_PRIORITY_REVISION,
      }
    }
    case "71st-bpsc-prelims-solved": {
      const m = await import("@/data/pyq-solved/bpsc-71st")
      return {
        meta: m.BPSC_71ST_META,
        questions: m.BPSC_71ST_QUESTIONS,
        sections: m.BPSC_71ST_SECTIONS,
        highPriorityRevision: m.BPSC_71ST_HIGH_PRIORITY_REVISION,
      }
    }
    default:
      return null
  }
}

export interface LoadSolvedPaperOptions {
  /** Skip the in-memory cache (e.g. during upload scripts or tests). */
  bypassCache?: boolean
  /** Disable R2 lookup and read only local fallback (useful in unit tests). */
  preferLocal?: boolean
}

/**
 * Load a solved paper payload:
 *   1. In-memory TTL cache (instant, zero network/DB calls)
 *   2. Cloudflare R2 gzipped JSON (`pyq-solved/<slug>.json.gz`)
 *   3. Local TypeScript fallback (for legacy papers not yet uploaded to R2)
 */
export async function loadSolvedPaperPayload(
  slug: string,
  options: LoadSolvedPaperOptions = {}
): Promise<SolvedPaperPayload | null> {
  if (!options.bypassCache) {
    const cached = memoryCache.get(slug)
    if (cached && cached.expiresAt > Date.now()) {
      return cached.payload
    }
  }

  let r2Failed = false
  if (!options.preferLocal && isPrivateStorageConfigured()) {
    const key = buildSolvedPaperJsonKey(slug)
    try {
      const buf = await getPrivateObjectBuffer(key)
      const payload = decodeSolvedPaperPayload(buf)
      setMemoryCache(slug, payload, "r2", CACHE_TTL_MS)
      return payload
    } catch (err: any) {
      r2Failed = true
      const code = err?.name || err?.Code || ""
      const status = err?.$metadata?.httpStatusCode
      const isMissing = code === "NoSuchKey" || code === "NotFound" || status === 404
      console.warn(
        `[solved-paper-loader] R2 read ${isMissing ? "miss" : "failure"} for ${key}; falling back to local data (short TTL ${LOCAL_FALLBACK_TTL_MS / 1000}s):`,
        err?.message || err
      )
    }
  }

  const local = await loadLocalFallback(slug)
  if (local) {
    setMemoryCache(slug, local, "local", r2Failed ? LOCAL_FALLBACK_TTL_MS : CACHE_TTL_MS)
    return local
  }
  return null
}

/** Return the local fallback payload directly (used by scripts and legacy bridge). */
export async function loadLocalSolvedPaperPayload(slug: string): Promise<SolvedPaperPayload | null> {
  return loadLocalFallback(slug)
}

export interface SingleLangImage {
  url: string
  alt: string
  caption?: string
}

export interface SingleLangTable {
  caption?: string
  headers: string[]
  rows: string[][]
}

export interface SingleLangContentBlock {
  heading?: string
  paragraphs?: string[]
  bullets?: string[]
  numbered?: string[]
  formula?: string
  flowSteps?: string[]
  tables?: SingleLangTable[]
  images?: SingleLangImage[]
}

export interface SingleLangQuestion {
  number: number
  sectionCode: string
  section?: string
  passageId?: string
  title: string
  question: string
  statements?: string[]
  listMatch?: {
    list1Title: string
    list1Items: string[]
    list2Title: string
    list2Items: string[]
    promptAfter?: string
  }
  images?: SingleLangImage[]
  tables?: SingleLangTable[]
  options: { letter: "A" | "B" | "C" | "D" | "E"; text: string }[]
  correctAnswers: ("A" | "B" | "C" | "D" | "E")[]
  correctAnswerDisplay?: string
  isDeleted: boolean
  isMultipleCorrect: boolean
  hasCaution?: boolean
  marks?: number
  negativeMarks?: number
  explanation: SingleLangContentBlock[]
  optionNotes: {
    letter: string
    label?: string
    verdict: "correct" | "incorrect" | "caution" | "deleted"
    text: string
  }[]
  optionAnalysisHeading?: string
  relatedFactsSections?: SingleLangContentBlock[]
  callouts?: { type: string; text: string }[]
  diagram?: {
    type?: string
    title: string
    caption?: string
    svg?: string
    markup?: string
    imageUrl?: string
    textSummary?: string
  }
  probableMcq?: {
    question: string
    options: { letter: "A" | "B" | "C" | "D" | "E"; text: string }[]
    correctLetter: "A" | "B" | "C" | "D" | "E"
    explanation: string
  }
  cautionNote?: string
  quickRevTopic?: string
  quickRevNote?: string
}

export interface SingleLangSolvedPaper {
  schemaVersion: 1
  lang: "en" | "hi"
  meta: {
    slug: string
    exam: string
    examName?: string
    stage: string
    year: number
    examDate?: string
    shift?: string
    setCode?: string
    title: string
    shortTitle: string
    subtitle?: string
    availableLanguages: string[]
    totalMarks?: number
    durationMinutes?: number
    marksPerQuestion?: number
    negativeMarks?: number
    sourceType: string
    answerKeyStatus: string
    contentVersion: number
    status: string
    totalTargetQuestions?: number
    lastUpdated?: string
    footnotes?: string[]
  }
  sections: {
    code: string
    title: string
    start: number
    end: number
    count: number
    marksPerQuestion?: number
    negativeMarks?: number
  }[]
  passages: {
    id: string
    title?: string
    text: string
    images?: SingleLangImage[]
    tables?: SingleLangTable[]
  }[]
  highPriorityRevision?: {
    group: string
    items: { q: string; a: string }[]
  }[]
  questions: SingleLangQuestion[]
}

export function legacyPayloadToSingleLang(payload: SolvedPaperPayload): SingleLangSolvedPaper {
  return {
    schemaVersion: 1,
    lang: "en",
    meta: {
      slug: payload.meta.slug,
      exam: "bpsc",
      examName: payload.meta.examName,
      stage: payload.meta.stage.toUpperCase(),
      year: payload.meta.year,
      title: payload.meta.title,
      shortTitle: payload.meta.shortTitle,
      subtitle: payload.meta.subtitle,
      availableLanguages: ["en"],
      sourceType: "OFFICIAL",
      answerKeyStatus: payload.meta.slug.startsWith("69th")
        ? "FINAL"
        : payload.meta.slug.startsWith("66th")
          ? "UNOFFICIAL"
          : "PROVISIONAL",
      contentVersion: 1,
      status: "PUBLISHED",
      totalTargetQuestions: payload.meta.totalTargetQuestions,
      lastUpdated: payload.meta.lastUpdated,
      footnotes: payload.meta.quickRevFootnotes,
    },
    sections: payload.sections,
    passages: [],
    highPriorityRevision: payload.highPriorityRevision,
    questions: payload.questions.map((q) => {
      const isDeleted = Boolean(q.isDeleted) || q.correctAnswer === "DELETED"
      return {
        number: q.number,
        sectionCode: q.sectionCode,
        section: q.section,
        title: q.title,
        question: q.questionText,
        statements: q.statements,
        listMatch: q.listMatch,
        options: q.options,
        correctAnswers: isDeleted ? [] : [q.correctAnswer as "A" | "B" | "C" | "D" | "E"],
        correctAnswerDisplay: q.correctAnswerDisplay,
        isDeleted,
        isMultipleCorrect: false,
        hasCaution: q.hasCaution,
        explanation: q.conceptSections,
        optionNotes: q.optionAnalysis,
        optionAnalysisHeading: q.optionAnalysisHeading,
        relatedFactsSections: q.relatedFactsSections,
        callouts: q.callouts,
        diagram: q.diagram,
        probableMcq: q.probableMcq,
        cautionNote: q.cautionNote,
        quickRevTopic: q.quickRevTopic,
        quickRevNote: q.quickRevNote,
      }
    }),
  }
}

/**
 * Load a single-language solved paper for unified ISR rendering.
 * - If a DB row specifies an `r2Key` (or `r2KeyHi` for Hindi), NEVER falls back to local .ts,
 *   including during `next build`. Any R2 read, parse, empty-payload, or missing-storage error
 *   is logged, NOT cached, and rethrown so Next.js returns 5xx (or preserves last good ISR page).
 * - Uses local legacy .ts payload ONLY when `targetKey` is null (pre-migration fallback) and `lang === "en"`.
 */
export async function loadSolvedPaperForRender(args: {
  slug: string
  lang: "en" | "hi"
  r2Key?: string | null
  r2KeyHi?: string | null
}): Promise<SingleLangSolvedPaper | null> {
  const targetKey = args.lang === "hi" ? args.r2KeyHi : args.r2Key
  const cacheKey = `${args.slug}:${args.lang}:${targetKey || "local"}`

  const cached = unifiedCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.paper
  }

  if (targetKey) {
    if (!isPrivateStorageConfigured()) {
      throw new Error(
        `[solved-paper-loader] Private R2/S3 storage is not configured; cannot load "${targetKey}" (refusing local fallback).`
      )
    }
    try {
      const buf = await getPrivateObjectBuffer(targetKey)
      const isGzip = buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b
      const jsonStr = (isGzip ? gunzipSync(buf) : buf).toString("utf-8")
      const parsed = JSON.parse(jsonStr) as SingleLangSolvedPaper
      if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        throw new Error(`Empty or invalid solved paper payload in R2 key "${targetKey}"`)
      }
      setUnifiedCache(cacheKey, parsed, CACHE_TTL_MS)
      return parsed
    } catch (err: any) {
      console.error(
        `[solved-paper-loader] Failed to read/parse R2 key "${targetKey}" for "${args.slug}" (not caching, refusing local fallback):`,
        err?.message || err
      )
      throw err instanceof Error ? err : new Error(String(err))
    }
  }

  if (args.lang === "en") {
    const local = await loadLocalFallback(args.slug)
    if (local && local.questions.length > 0) {
      const paper = legacyPayloadToSingleLang(local)
      setUnifiedCache(cacheKey, paper, CACHE_TTL_MS)
      return paper
    }
  }

  return null
}

/** Clear the unified single-language in-memory cache (used by tests/revalidation). */
export function clearUnifiedSolvedPaperCache(): void {
  unifiedCache.clear()
}
