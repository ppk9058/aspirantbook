"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { Share2, Download, Check } from "lucide-react"
import { useMobileAuth } from "@/components/auth/MobileAuthContext"
import { buildDownloadCallbackUrl, downloadPdfWithErrorHandling } from "@/lib/pdf/download-resume"
import { trackEvent } from "@/lib/analytics/events"

/**
 * Share + Download-Solution-PDF actions for a public question page.
 * Guests clicking Download Solution PDF open MobileAuthModal (with OTP & Google
 * login) and resume the download automatically after login.
 */
interface QuestionActionsProps {
  pdfDownloadUrl?: string
  analytics?: {
    feature: string
    paper: string
    surface: string
  }
}

export function QuestionActions({ pdfDownloadUrl, analytics }: QuestionActionsProps = {}) {
  const { status } = useSession()
  const { openMobileAuth } = useMobileAuth()
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(false)
  const [downloadBusy, setDownloadBusy] = useState(false)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  const trackAction = (action: string, detail?: string) => {
    if (!analytics) return
    trackEvent("pyq_study_action", {
      ...analytics,
      action,
      ...(detail ? { detail } : {}),
    })
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setError(false)
      trackAction("share", "copied")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError(true)
      trackAction("share", "failed")
      setTimeout(() => setError(false), 2500)
    }
  }

  const openLoginForDownload = () => {
    const currentPath =
      typeof window !== "undefined" ? window.location.pathname + window.location.search : "/pyqs"
    openMobileAuth({
      actionType: "download",
      callbackUrl: pdfDownloadUrl
        ? buildDownloadCallbackUrl(currentPath, pdfDownloadUrl, "/pyqs")
        : currentPath,
      onSuccess: () => {
        if (pdfDownloadUrl) {
          void startPdfDownload()
        } else {
          window.print()
        }
      },
    })
  }

  const startPdfDownload = async () => {
    if (!pdfDownloadUrl) return
    setDownloadBusy(true)
    setDownloadError(null)
    const res = await downloadPdfWithErrorHandling(pdfDownloadUrl)
    setDownloadBusy(false)
    if (!res.ok) {
      if (res.reason === "auth_required") {
        openLoginForDownload()
        return
      }
      setDownloadError(res.message)
    }
  }

  const handleDownload = () => {
    setDownloadError(null)
    // Wait while NextAuth resolves the session; never treat loading as guest.
    if (status === "loading") return
    trackAction("print")
    if (status !== "authenticated") {
      openLoginForDownload()
      return
    }

    if (pdfDownloadUrl) {
      void startPdfDownload()
    } else {
      window.print()
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5 print:hidden">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={share}
          aria-label={error ? "Copy failed, try again" : copied ? "Link copied" : "Share this question"}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
        >
          {copied ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Share2 className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{error ? "Copy failed" : copied ? "Copied" : "Share"}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={status === "loading" || downloadBusy}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 disabled:cursor-wait cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>
            {status === "loading"
              ? "Checking session..."
              : downloadBusy
                ? "Preparing PDF..."
                : "Download Solution PDF"}
          </span>
        </button>
      </div>
      {downloadError && (
        <p role="alert" data-testid="question-download-error" className="text-xs font-medium text-destructive">
          {downloadError}
        </p>
      )}
    </div>
  )
}
