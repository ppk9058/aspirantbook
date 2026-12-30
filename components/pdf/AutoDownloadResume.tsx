"use client"

import { useEffect, useRef, useState } from "react"
import { useSession } from "next-auth/react"
import { usePathname, useSearchParams, useRouter } from "next/navigation"
import {
  PDF_DOWNLOAD_HANDLED_KEY,
  consumeDownloadParam,
  downloadPdfWithErrorHandling,
} from "@/lib/pdf/download-resume"

/**
 * Listens for `?autoDownload=/api/...` after an OTP or Google OAuth redirect.
 * When the user is authenticated, triggers the pending PDF download once and
 * strips the query parameter so refreshes never re-download.
 */
export function AutoDownloadResume() {
  const { status } = useSession()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const handledRef = useRef<string | null>(null)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  useEffect(() => {
    if (status !== "authenticated") return
    const qs = searchParams?.toString() || ""
    if (!qs.includes("autoDownload=")) return

    const fullPath = `${pathname || "/"}${qs ? `?${qs}` : ""}`
    const { downloadUrl, cleanPath } = consumeDownloadParam(fullPath)
    if (!downloadUrl) return

    // Guard against duplicate triggers within the same mount or refresh
    if (handledRef.current === downloadUrl) return
    handledRef.current = downloadUrl

    try {
      const prev = sessionStorage.getItem(PDF_DOWNLOAD_HANDLED_KEY)
      if (prev === `${fullPath}`) return
      sessionStorage.setItem(PDF_DOWNLOAD_HANDLED_KEY, `${fullPath}`)
    } catch {
      // sessionStorage may be blocked in strict private mode
    }

    router.replace(cleanPath, { scroll: false })
    void downloadPdfWithErrorHandling(downloadUrl).then((res) => {
      if (!res.ok) {
        setDownloadError(res.message)
      }
    })
  }, [status, pathname, searchParams, router])

  if (!downloadError) return null

  return (
    <div
      role="alert"
      data-testid="auto-download-error"
      className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-xl border border-destructive/30 bg-card text-card-foreground shadow-lg px-4 py-3 flex items-start justify-between gap-3"
    >
      <p className="text-xs sm:text-sm font-medium text-destructive">{downloadError}</p>
      <button
        type="button"
        onClick={() => setDownloadError(null)}
        className="text-xs font-semibold text-muted-foreground hover:text-foreground shrink-0 min-h-[28px] px-1.5 cursor-pointer"
        aria-label="Dismiss download error"
      >
        Dismiss
      </button>
    </div>
  )
}
