"use client"

import { useState } from "react"
import { Check, Link2, MessageCircle, Share2 } from "lucide-react"
import { toast } from "sonner"

interface ShareBarProps {
  title: string
  /** Optional custom share sentence (e.g. "I scored 5/5 on the 72nd BPSC Free Mock — beat my score on AspirantBook!") */
  shareText?: string
  /** Optional canonical URL; falls back to window.location.href on click */
  url?: string
  /** Optional heading label shown above or beside buttons */
  label?: string
  className?: string
}

export function ShareBar({
  title,
  shareText,
  url,
  label = "Share",
  className = "",
}: ShareBarProps) {
  const [copied, setCopied] = useState(false)

  const getShareUrl = () => {
    if (url) return url
    if (typeof window !== "undefined") return window.location.href
    return ""
  }

  const getMessage = () => shareText || title

  const openShareWindow = (platform: "whatsapp" | "x" | "linkedin") => {
    const shareUrl = getShareUrl()
    const text = getMessage()
    let target = ""

    if (platform === "whatsapp") {
      target = `https://wa.me/?text=${encodeURIComponent(`${text}\n${shareUrl}`)}`
    } else if (platform === "x") {
      target = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`
    } else {
      target = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`
    }

    if (typeof window !== "undefined") {
      window.open(target, "_blank", "noopener,noreferrer")
    }
  }

  const handleCopy = async () => {
    const shareUrl = getShareUrl()
    if (!shareUrl || typeof navigator === "undefined" || !navigator.clipboard) {
      toast.error("Could not copy link. Please copy it from the address bar.")
      return
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast.success("Link copied to clipboard!")
      setTimeout(() => setCopied(false), 2200)
    } catch {
      toast.error("Clipboard permission denied. Please copy the URL manually.")
    }
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      role="group"
      aria-label={`${label} options`}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground mr-1">
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </span>

      <button
        type="button"
        onClick={() => openShareWindow("whatsapp")}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-3.5 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-600/20 transition-colors cursor-pointer"
        aria-label="Share on WhatsApp"
      >
        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>WhatsApp</span>
      </button>

      <button
        type="button"
        onClick={() => openShareWindow("x")}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors cursor-pointer"
        aria-label="Share on X"
      >
        <span className="font-black text-sm leading-none" aria-hidden="true">𝕏</span>
        <span>Post on X</span>
      </button>

      <button
        type="button"
        onClick={() => openShareWindow("linkedin")}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sky-600/30 bg-sky-600/10 px-3.5 py-2 text-xs font-bold text-sky-800 dark:text-sky-200 hover:bg-sky-600/20 transition-colors cursor-pointer"
        aria-label="Share on LinkedIn"
      >
        <span className="font-black text-xs leading-none" aria-hidden="true">in</span>
        <span>LinkedIn</span>
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors cursor-pointer"
        aria-label="Copy link"
      >
        {copied ? (
          <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{copied ? "Copied!" : "Copy Link"}</span>
      </button>
    </div>
  )
}
