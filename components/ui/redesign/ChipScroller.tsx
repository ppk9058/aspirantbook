"use client"

import React from "react"
import { cn } from "@/lib/utils"

interface ChipScrollerProps {
  children: React.ReactNode
  className?: string
  ariaLabel?: string
}

/**
 * Single-row horizontal chip scroller with hidden native scrollbar
 * and a right-edge fade affordance. Native scrolling remains fully active.
 */
export function ChipScroller({ children, className, ariaLabel }: ChipScrollerProps) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <div
        role={ariaLabel ? "region" : undefined}
        aria-label={ariaLabel}
        className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pr-6 py-0.5 scroll-smooth"
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background via-background/80 to-transparent"
      />
    </div>
  )
}

export function chipClassName(active: boolean) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 min-h-[44px] sm:min-h-[36px] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
    active
      ? "bg-primary text-primary-foreground border-primary shadow-xs"
      : "bg-card text-foreground border-border hover:bg-muted"
  )
}
