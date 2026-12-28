"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { Share2, Download, Check } from "lucide-react"
import { useMobileAuth } from "@/components/auth/MobileAuthContext"
import { buildDownloadCallbackUrl, triggerBrowserPdfDownload } from "@/lib/pdf/download-resume"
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

  const handleDownload = () => {
    trackAction("print")
    const isAuthenticated = status === "authenticated"
    const currentPath =
      typeof window !== "undefined" ? window.location.pathname + window.location.search : "/pyqs"

    if (!isAuthenticated) {
      openMobileAuth({
        actionType: "download",
        callbackUrl: pdfDownloadUrl
          ? buildDownloadCallbackUrl(currentPath, pdfDownloadUrl, "/pyqs")
          : currentPath,
        onSuccess: () => {
          if (pdfDownloadUrl) {
            triggerBrowserPdfDownload(pdfDownloadUrl)
          } else {
            window.print()
          }
        },
      })
      return
    }

    if (pdfDownloadUrl) {
      triggerBrowserPdfDownload(pdfDownloadUrl)
    } else {
      window.print()
    }
  }

  return (
    <div className="flex items-center gap-2 print:hidden">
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
        className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 cursor-pointer"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>Download Solution PDF</span>
      </button>
    </div>
  )
}
