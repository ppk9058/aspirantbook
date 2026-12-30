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
    return
  }
  memoryCache.clear()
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

/** Return the local fallback payload directly (used by upload scripts). */
export async function loadLocalSolvedPaperPayload(slug: string): Promise<SolvedPaperPayload | null> {
  return loadLocalFallback(slug)
}
