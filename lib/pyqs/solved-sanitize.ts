/**
 * Server-safe HTML & SVG sanitization helpers for R2-backed solved PYQ papers.
 * Zero browser/DOM dependency so it runs identically in Node RSC and unit tests.
 */

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** Validate href/src URLs: allow http(s), relative "/", hash "#", and safe data:image/* only. */
export function sanitizeUrl(raw?: string | null): string {
  if (!raw) return ""
  const trimmed = raw.trim()
  if (!trimmed) return ""
  const lower = trimmed.toLowerCase().replace(/[\u0000-\u0020]+/g, "")
  if (lower.startsWith("javascript:") || lower.startsWith("vbscript:")) return ""
  if (lower.startsWith("data:")) {
    return /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(lower) ? trimmed : ""
  }
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed
  }
  return ""
}

const FORBIDDEN_TAG_BLOCK_RE =
  /<(script|style|iframe|object|embed|foreignObject|applet|form|textarea|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi
const FORBIDDEN_VOID_TAG_RE =
  /<\/?(script|style|iframe|object|embed|foreignObject|applet|form|input|button|textarea|meta|link|base|noscript)\b[^>]*\/?>/gi
const EVENT_HANDLER_RE = /\s+on[a-z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi
const JS_URL_ATTR_RE =
  /\s+(href|src|xlink:href|action|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript|data:(?!image\/(?:png|jpeg|jpg|webp|gif);base64,))[^"]*"|'\s*(?:javascript|vbscript|data:(?!image\/(?:png|jpeg|jpg|webp|gif);base64,))[^']*'|(?:javascript|vbscript):[^\s>]+)/gi

/**
 * Strip dangerous tags, inline event handlers, and scriptable URLs from trusted
 * editorial HTML or exported diagram markup before rendering via dangerouslySetInnerHTML.
 */
export function sanitizeSolvedHtml(raw?: string | null): string {
  if (!raw) return ""
  return raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(FORBIDDEN_TAG_BLOCK_RE, "")
    .replace(FORBIDDEN_VOID_TAG_RE, "")
    .replace(EVENT_HANDLER_RE, "")
    .replace(JS_URL_ATTR_RE, "")
}

/**
 * Sanitize inline SVG markup: strips scripts, foreignObject, event handlers,
 * and unsafe href/xlink:href values.
 */
export function sanitizeSolvedSvg(raw?: string | null): string {
  if (!raw) return ""
  const cleaned = sanitizeSolvedHtml(raw).trim()
  if (!/^<svg\b/i.test(cleaned)) return ""
  return cleaned
}
