import legacyRedirects from "@/config/legacy-redirects.json"

export interface LegacyRedirect {
  source: string
  destination: string
  permanent: boolean
}

/**
 * Single source of truth for retired URLs.
 *
 * `next.config.js` serves these as real 308 redirects; this resolver mirrors the
 * same table for tests and for any server-side link normalisation. Keeping one
 * JSON file means the config and the tests can never drift apart.
 */
export const LEGACY_REDIRECTS = legacyRedirects as LegacyRedirect[]

const WILDCARD = "/:path*"

/**
 * Resolves an incoming pathname to its replacement, or `null` when the path is
 * not retired. Query strings are preserved by the caller (Next.js does this
 * automatically for config redirects).
 */
export function resolveLegacyRedirect(pathname: string): string | null {
  if (!pathname) return null
  const clean = pathname.split("?")[0].split("#")[0]
  const normalised = clean.length > 1 ? clean.replace(/\/+$/, "") : clean

  for (const rule of LEGACY_REDIRECTS) {
    if (rule.source.endsWith(WILDCARD)) {
      const base = rule.source.slice(0, -WILDCARD.length)
      if (normalised === base) {
        return rule.destination.replace(WILDCARD, "")
      }
      if (normalised.startsWith(`${base}/`)) {
        const rest = normalised.slice(base.length)
        return rule.destination.replace(WILDCARD, rest)
      }
    } else if (rule.source === normalised) {
      return rule.destination
    }
  }

  return null
}
