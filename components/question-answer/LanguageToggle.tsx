"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { qaLanguageHref } from "@/lib/navigation/qa-language"

/**
 * EN / हिन्दी switch for Question & Answer. It keeps the current topic (and any
 * server-provided filter query) because only the `/question-answer/hi` segment
 * changes.
 */
export default function LanguageToggle({ search = "" }: { search?: string }) {
  const pathname = usePathname() || "/question-answer"
  const isHindi = pathname.startsWith("/question-answer/hi")

  const base =
    "inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-xs font-bold transition-colors"
  const active = "bg-primary text-primary-foreground"
  const idle = "text-muted-foreground hover:bg-muted hover:text-foreground"

  return (
    <nav
      aria-label="Question language"
      className="inline-flex items-center gap-1 rounded-xl border border-border bg-card p-1"
    >
      <Link
        href={qaLanguageHref(pathname, "en", search)}
        aria-current={!isHindi ? "page" : undefined}
        data-testid="qa-lang-en"
        className={`${base} ${!isHindi ? active : idle}`}
      >
        English
      </Link>
      <Link
        href={qaLanguageHref(pathname, "hi", search)}
        aria-current={isHindi ? "page" : undefined}
        data-testid="qa-lang-hi"
        className={`${base} ${isHindi ? active : idle}`}
      >
        हिन्दी
      </Link>
    </nav>
  )
}
