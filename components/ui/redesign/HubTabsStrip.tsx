"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const HUB_TABS = [
  { label: "Test Series", href: "/test-series", match: (p: string) => p.startsWith("/test-series") },
  { label: "PYQs", href: "/pyqs", match: (p: string) => p.startsWith("/pyqs") },
  { label: "Quizzes", href: "/current-affairs-quizzes", match: (p: string) => p.startsWith("/current-affairs") },
  { label: "Q&A", href: "/question-answer", match: (p: string) => p.startsWith("/question-answer") },
  { label: "Tutorials", href: "/tutorials", match: (p: string) => p.startsWith("/tutorials") },
]

/**
 * Shared sibling navigation strip for the learning/tests hub pages (M8).
 * Single horizontal scroll row, hidden scrollbar, fade edge, existing routes only.
 */
export function HubTabsStrip({ className }: { className?: string }) {
  const pathname = usePathname() || ""

  return (
    <div className={cn("relative min-w-0", className)}>
      <nav
        aria-label="Study & Tests Sections"
        data-testid="hub-tabs-strip"
        className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pr-6 pb-0.5 border-b border-border"
      >
        {HUB_TABS.map((tab) => {
          const active = tab.match(pathname)
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              data-testid={`hub-tab-${tab.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className={cn(
                "inline-flex shrink-0 items-center justify-center whitespace-nowrap px-3.5 min-h-[44px] sm:min-h-[40px] text-xs sm:text-sm font-semibold border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-t-lg",
                active
                  ? "border-primary text-primary bg-accent/60"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/60"
              )}
            >
              {tab.label}
            </Link>
          )
        })}
      </nav>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0.5 right-0 w-8 bg-gradient-to-l from-background via-background/80 to-transparent"
      />
    </div>
  )
}
