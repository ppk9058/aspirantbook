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

export type PdfDownloadResult =
  | { ok: true }
  | { ok: false; reason: "auth_required"; message: string }
  | { ok: false; reason: "error"; status?: number; code?: string; message: string }

function mapPdfErrorMessage(status: number, code?: string, serverMessage?: string): string {
  if (code === "PDF_NOT_READY") {
    return "This solution PDF is being prepared and is not available yet. Please check back shortly."
  }
  if (code === "STORAGE_NOT_CONFIGURED") {
    return "PDF download storage is temporarily unavailable. Please try again later."
  }
  if (status === 404) {
    return serverMessage || "This PDF file is not available right now. Please try again later."
  }
  if (status === 403) {
    return serverMessage || "You do not have access to download this PDF."
  }
  if (status >= 500) {
    return "The server could not prepare this PDF right now. Please try again in a moment."
  }
  return serverMessage || "Could not download this PDF. Please try again."
}

/**
 * Preflights a same-origin PDF download endpoint with credentials and
 * `redirect: "manual"` so API JSON errors (404/503/500) are surfaced in-page
 * instead of triggering a broken browser download ("File wasn't available on site").
 *
 * Cross-origin 302 redirects (e.g. Cloudflare R2 signed URLs) return an
 * `opaqueredirect` response, at which point we hand off to a standard anchor
 * download so R2 CORS headers are not required.
 */
export async function downloadPdfWithErrorHandling(
  downloadUrl: string,
  filename?: string
): Promise<PdfDownloadResult> {
  if (typeof window === "undefined" || !isSafeRelativeDownloadUrl(downloadUrl)) {
    return { ok: false, reason: "error", message: "Invalid PDF download link." }
  }

  let res: Response
  try {
    res = await fetch(downloadUrl, {
      method: "GET",
      credentials: "include",
      redirect: "manual",
      cache: "no-store",
    })
  } catch {
    return {
      ok: false,
      reason: "error",
      message: "Network error while downloading PDF. Please check your connection and try again.",
    }
  }

  // Opaque redirect (302 to R2/S3 signed URL) or explicit 3xx means auth passed
  // and the file exists in storage; let the browser follow the download natively.
  if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400)) {
    const started = triggerBrowserPdfDownload(downloadUrl, filename)
    return started
      ? { ok: true }
      : { ok: false, reason: "error", message: "Could not start the PDF download." }
  }

  if (res.status === 401) {
    let message = "Please sign in to download this PDF."
    try {
      const data = await res.json()
      if (typeof data?.message === "string" && data.message.trim()) message = data.message
    } catch {
      // keep default message
    }
    return { ok: false, reason: "auth_required", message }
  }

  if (!res.ok) {
    let code: string | undefined
    let serverMessage: string | undefined
    try {
      const data = await res.json()
      if (typeof data?.code === "string") code = data.code
      if (typeof data?.message === "string" && data.message.trim()) {
        serverMessage = data.message
      } else if (typeof data?.error === "string" && data.error.trim()) {
        serverMessage = data.error
      }
    } catch {
      // non-JSON error body
    }
    return {
      ok: false,
      reason: "error",
      status: res.status,
      code,
      message: mapPdfErrorMessage(res.status, code, serverMessage),
    }
  }

  // Direct PDF stream response (200 OK): save via Blob URL in a single request
  try {
    const contentType = res.headers.get("content-type") || ""
    if (contentType.includes("application/json")) {
      const data = await res.json().catch(() => null)
      return {
        ok: false,
        reason: "error",
        code: typeof data?.code === "string" ? data.code : undefined,
        message: mapPdfErrorMessage(
          500,
          typeof data?.code === "string" ? data.code : undefined,
          typeof data?.message === "string" ? data.message : undefined
        ),
      }
    }
    const blob = await res.blob()
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = objectUrl
    link.setAttribute("download", filename || "document.pdf")
    link.rel = "noopener"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000)
    return { ok: true }
  } catch {
    return {
      ok: false,
      reason: "error",
      message: "Could not save the downloaded PDF. Please try again.",
    }
  }
}

