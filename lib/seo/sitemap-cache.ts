import type { MetadataRoute } from "next"

interface CachedSitemapEntry {
  entries: MetadataRoute.Sitemap
  cachedAt: number
}

export interface ResolveSitemapOptions {
  /**
   * Returns true only when the freshly loaded sitemap contains a complete,
   * trustworthy set of URLs (never an empty/partial/build-time fallback).
   */
  isComplete: (entries: MetadataRoute.Sitemap) => boolean
  /**
   * Freshness window in milliseconds (default: 1 hour). When a cached good
   * snapshot is still fresh, we serve it without re-querying the DB.
   */
  ttlMs?: number
}

const DEFAULT_TTL_MS = 60 * 60 * 1000 // 1 hour
const lastGoodCache = new Map<string, CachedSitemapEntry>()

export function resetSitemapCacheForTests(): void {
  lastGoodCache.clear()
}

export function hasCachedSitemapForTests(key: string): boolean {
  return lastGoodCache.has(key)
}

/**
 * Resilient sitemap loader:
 * - Never caches empty, partial, or build-phase results.
 * - Serves the last good cached sitemap when the DB fails or returns incomplete data
 *   instead of returning HTTP 500 or overwriting good XML with empty/partial XML.
 * - Rethrows on cold start when no good sitemap has ever been cached yet.
 */
export async function resolveSitemapEntries(
  key: string,
  loader: () => Promise<MetadataRoute.Sitemap>,
  options: ResolveSitemapOptions
): Promise<MetadataRoute.Sitemap> {
  const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS
  const cached = lastGoodCache.get(key)
  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build"

  if (cached && Date.now() - cached.cachedAt < ttlMs) {
    return cached.entries
  }

  try {
    const entries = await loader()
    const valid =
      Array.isArray(entries) &&
      entries.length > 0 &&
      options.isComplete(entries)

    if (!valid) {
      if (cached) {
        console.warn(
          `[sitemap-cache] "${key}" returned incomplete/empty data (${entries?.length ?? 0} URLs); serving last good snapshot (${cached.entries.length} URLs).`
        )
        return cached.entries
      }
      throw new Error(`Sitemap "${key}" returned empty or incomplete data and no cached snapshot exists.`)
    }

    if (!isBuildPhase) {
      lastGoodCache.set(key, {
        entries,
        cachedAt: Date.now(),
      })
    }
    return entries
  } catch (err) {
    if (cached) {
      const msg = err instanceof Error ? err.message : String(err)
      console.warn(
        `[sitemap-cache] "${key}" failed (${msg}); serving last good snapshot (${cached.entries.length} URLs).`
      )
      return cached.entries
    }
    throw err
  }
}
