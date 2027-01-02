import type { MetadataRoute } from "next"

/**
 * Normalizes a sitemap URL to a canonical string:
 * - trims whitespace
 * - strips trailing slash except on root path ("/")
 * - drops hash fragments and query strings so alternate URLs never leak in
 */
export function normalizeSitemapUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ""
  try {
    const parsed = new URL(trimmed)
    parsed.hash = ""
    parsed.search = ""
    if (parsed.pathname.length > 1 && parsed.pathname.endsWith("/")) {
      parsed.pathname = parsed.pathname.replace(/\/+$/, "")
    }
    return parsed.toString()
  } catch {
    return trimmed.replace(/#.*$/, "").replace(/\?.*$/, "").replace(/\/+$/, "") || "/"
  }
}

export interface DedupeResult {
  entries: MetadataRoute.Sitemap
  removedCount: number
  removedUrls: string[]
}

/**
 * Deduplicates sitemap entries by normalized canonical URL.
 * Keeps the first occurrence (so higher-priority static/canonical entries win)
 * and strips any empty or non-http(s) URLs.
 */
export function deduplicateSitemapEntries(entries: MetadataRoute.Sitemap): DedupeResult {
  const seen = new Set<string>()
  const deduped: MetadataRoute.Sitemap = []
  const removedUrls: string[] = []

  for (const entry of entries) {
    const normalized = normalizeSitemapUrl(entry.url)
    if (!normalized || !/^https?:\/\//i.test(normalized)) {
      removedUrls.push(entry.url)
      continue
    }
    if (seen.has(normalized)) {
      removedUrls.push(entry.url)
      continue
    }
    seen.add(normalized)
    deduped.push({ ...entry, url: normalized })
  }

  return {
    entries: deduped,
    removedCount: removedUrls.length,
    removedUrls,
  }
}

/**
 * Returns true if a course slug belongs in the /tutorials/* sitemap index
 * (matches the filtering rules on /tutorials so non-tutorial/video courses
 * and canonicalized slugs are never emitted as duplicate tutorial URLs).
 */
export function isIndexableTutorialCourseSlug(slug: string | null | undefined): boolean {
  if (!slug) return false
  const lowerSlug = slug.toLowerCase()
  return (
    !lowerSlug.includes("video") &&
    lowerSlug !== "72nd-bpsc-prelims-current-affairs"
  )
}
