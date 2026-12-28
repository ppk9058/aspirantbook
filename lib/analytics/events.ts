import { isSensitivePath, stripQueryAndHash } from "./routes"

export type SecondsBucket =
  | "0-10"
  | "10-30"
  | "30-60"
  | "60-180"
  | "180-600"
  | "600+"

export function secondsToBucket(seconds: number): SecondsBucket {
  if (!Number.isFinite(seconds) || seconds < 10) return "0-10"
  if (seconds < 30) return "10-30"
  if (seconds < 60) return "30-60"
  if (seconds < 180) return "60-180"
  if (seconds < 600) return "180-600"
  return "600+"
}

export const ALLOWED_EVENTS: Record<string, readonly string[]> = {
  feature_time: ["feature", "seconds_bucket", "transport_type"],
  feature_scroll: ["feature", "depth"],
  nav_click: ["item", "feature"],
  cta_click: ["location", "feature"],
  book_action: ["action", "location", "feature"],
  pass_page_view: ["source"],
  buy_pass_click: ["location"],
  checkout_started: ["location", "item_type"],
  payment_success: ["item_type"],
  payment_failed: ["reason"],
  pyq_study_action: ["action", "feature", "paper", "surface", "detail"],
  test_series_click: ["location", "feature"],
} as const

export type AnalyticsEventName = keyof typeof ALLOWED_EVENTS

const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/
const PHONE_RE = /\+?\d[\d\s\-()]{7,}\d/
const LONG_DIGITS_RE = /\d{6,}/

export function isUnsafePiiValue(value: string): boolean {
  if (value.length > 40) return true
  if (EMAIL_RE.test(value)) return true
  if (PHONE_RE.test(value)) return true
  if (LONG_DIGITS_RE.test(value)) return true
  return false
}

export function sanitizeEventParams(
  eventName: string,
  params?: Record<string, unknown>
): Record<string, string | number | boolean> | null {
  const allowedKeys = ALLOWED_EVENTS[eventName]
  if (!allowedKeys) return null

  const clean: Record<string, string | number | boolean> = {}
  if (!params || typeof params !== "object") return clean

  for (const key of allowedKeys) {
    if (!(key in params)) continue
    const raw = params[key]
    if (typeof raw === "string") {
      const trimmed = raw.trim()
      if (!trimmed || isUnsafePiiValue(trimmed)) continue
      clean[key] = trimmed
    } else if (typeof raw === "number") {
      if (!Number.isFinite(raw)) continue
      clean[key] = raw
    } else if (typeof raw === "boolean") {
      clean[key] = raw
    }
  }

  return clean
}

function getGtag(): ((...args: unknown[]) => void) | null {
  if (typeof window === "undefined") return null
  const w = window as unknown as { gtag?: (...args: unknown[]) => void }
  return typeof w.gtag === "function" ? w.gtag : null
}

/**
 * Dispatches a whitelisted, PII-scrubbed analytics event to GA4.
 * Safe no-op when GA4 is not loaded; never throws.
 */
export function trackEvent(
  name: string,
  params?: Record<string, unknown>
): void {
  try {
    const gtag = getGtag()
    if (!gtag) return
    const sanitized = sanitizeEventParams(name, params)
    if (!sanitized) return
    gtag("event", name, sanitized)
  } catch {
    // Analytics must never break app or payment flows.
  }
}

/**
 * Dispatches a manual GA4 page_view with query string and hash stripped.
 * Skips sensitive routes completely.
 */
export function trackPageView(pathnameWithPossibleQuery: string): void {
  try {
    const cleanPath = stripQueryAndHash(pathnameWithPossibleQuery)
    if (isSensitivePath(cleanPath)) return
    const gtag = getGtag()
    if (!gtag) return
    gtag("event", "page_view", { page_path: cleanPath })
  } catch {
    // Analytics must never break navigation.
  }
}
