"use client"

import { useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { usePathname, useSearchParams, useRouter } from "next/navigation"
import {
  PDF_DOWNLOAD_HANDLED_KEY,
  consumeDownloadParam,
  triggerBrowserPdfDownload,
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
    triggerBrowserPdfDownload(downloadUrl)
  }, [status, pathname, searchParams, router])

  return null
}
