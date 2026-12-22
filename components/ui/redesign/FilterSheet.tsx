"use client"

import React, { useEffect } from "react"
import { X, SlidersHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"

interface FilterSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  activeCount: number
  onReset?: () => void
  children: React.ReactNode
  triggerLabel?: string
  triggerClassName?: string
  testId?: string
}

/**
 * Mobile filter trigger button + accessible bottom sheet modal.
 * Keeps every filter control reachable in 1 tap (open) -> 1 tap (select).
 */
export function FilterSheet({
  open,
  onOpenChange,
  title = "Filters",
  activeCount,
  onReset,
  children,
  triggerLabel = "Filters",
  triggerClassName,
  testId = "filter-sheet",
}: FilterSheetProps) {
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [open, onOpenChange])

  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        data-testid={`${testId}-trigger`}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 min-h-[44px] text-xs font-semibold text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          activeCount > 0 && "border-primary/50 text-primary",
          triggerClassName
        )}
      >
        <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{triggerLabel}</span>
        {activeCount > 0 && (
          <span
            aria-label={`${activeCount} active`}
            className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground"
          >
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          data-testid={`${testId}-dialog`}
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => onOpenChange(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg max-h-[85dvh] rounded-t-2xl border-t border-border bg-card text-card-foreground shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-foreground">{title}</h2>
                {activeCount > 0 && (
                  <span className="inline-flex items-center rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                    {activeCount} active
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close filters"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto px-4 py-4 space-y-4">
              {children}
            </div>

            <div
              className="flex items-center gap-2 px-4 pt-3 border-t border-border bg-card"
              style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}
            >
              {onReset && activeCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onReset()
                    onOpenChange(false)
                  }}
                  className="flex-1 min-h-[44px] rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Reset Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-teal-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
