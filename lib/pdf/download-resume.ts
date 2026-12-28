/**
 * Pure helpers for resuming a PDF download after OTP or Google OAuth login.
 *
 * Guests who click a Download PDF button see the MobileAuthModal popup (with
 * both OTP and Google login visible). The callbackUrl carries a safe relative
 * `autoDownload` query parameter pointing to an internal `/api/` PDF endpoint.
 * Once authenticated, AutoDownloadResume consumes the parameter once and
 * starts the download automatically.
 */
import { sanitizeReturnPath } from "@/lib/utils/return-path"

export const PDF_DOWNLOAD_QUERY_PARAM = "autoDownload"
export const PDF_DOWNLOAD_HANDLED_KEY = "ab_auto_download_last"

/** Only allow same-origin relative API download paths (prevents open redirects / XSS). */
export function isSafeRelativeDownloadUrl(rawUrl?: string | null): boolean {
  if (!rawUrl || typeof rawUrl !== "string") return false
  const trimmed = rawUrl.trim()
  if (!trimmed.startsWith("/api/")) return false
  if (trimmed.startsWith("//") || trimmed.includes("://")) return false
  if (/[\r\n\0]/.test(trimmed)) return false
  return true
}

/**
 * Appends `autoDownload=<encoded downloadUrl>` to a sanitized return path so
 * Google OAuth redirects and page reloads resume the exact download.
 */
export function buildDownloadCallbackUrl(
  rawPath: string | null | undefined,
  downloadUrl: string,
  fallback = "/pyqs"
): string {
  const safePath = sanitizeReturnPath(rawPath, fallback)
  if (!isSafeRelativeDownloadUrl(downloadUrl)) return safePath
  const url = new URL(safePath, "http://localhost")
  url.searchParams.set(PDF_DOWNLOAD_QUERY_PARAM, downloadUrl)
  return `${url.pathname}${url.search}${url.hash}`
}

/**
 * Reads and removes the `autoDownload` query parameter from a URL path.
 */
export function consumeDownloadParam(path: string): {
  downloadUrl: string | null
  cleanPath: string
} {
  const url = new URL(path, "http://localhost")
  const candidate = url.searchParams.get(PDF_DOWNLOAD_QUERY_PARAM)
  const downloadUrl = isSafeRelativeDownloadUrl(candidate) ? candidate : null
  if (url.searchParams.has(PDF_DOWNLOAD_QUERY_PARAM)) {
    url.searchParams.delete(PDF_DOWNLOAD_QUERY_PARAM)
  }
  return {
    downloadUrl,
    cleanPath: `${url.pathname}${url.search}${url.hash}`,
  }
}

/**
 * Triggers a browser file download using a temporary anchor element.
 */
export function triggerBrowserPdfDownload(downloadUrl: string, filename?: string): boolean {
  if (typeof document === "undefined" || !isSafeRelativeDownloadUrl(downloadUrl)) {
    return false
  }
  const link = document.createElement("a")
  link.href = downloadUrl
  link.setAttribute("download", filename || "")
  link.rel = "noopener"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  return true
}
