import React from "react"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  subtitle?: string
  eyebrow?: React.ReactNode
  trustRow?: React.ReactNode
  actions?: React.ReactNode
  aside?: React.ReactNode
  variant?: "default" | "hero"
  className?: string
}

/**
 * Shared mobile-first page header block.
 * - Mobile H1: 22px / 28px bold (text-[22px] leading-[28px]).
 * - Subtitle capped to 2 lines on mobile so first result cards stay above y=420px.
 * - Hero variant collapses to <=120px on mobile while preserving title, copy, and trust badges.
 */
export function PageHeader({
  title,
  subtitle,
  eyebrow,
  trustRow,
  actions,
  aside,
  variant = "default",
  className,
}: PageHeaderProps) {
  if (variant === "hero") {
    return (
      <header
        data-testid="page-hero"
        className={cn(
          "relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-teal-900 to-teal-800 dark:from-slate-950 dark:via-teal-950 dark:to-slate-900 text-white border border-teal-800/40 shadow-sm px-3.5 py-2.5 sm:px-6 sm:py-5 lg:px-7 lg:py-6",
          className
        )}
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-1.5 sm:gap-5">
          <div className="min-w-0 flex-1 space-y-1 sm:space-y-2">
            {eyebrow ? (
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-teal-100 text-[11px] font-semibold">
                {eyebrow}
              </div>
            ) : null}
            <h1 className="text-[20px] leading-[24px] sm:text-3xl font-bold tracking-tight text-white">
              {title}
            </h1>
            {subtitle ? (
              <p className="text-[12px] leading-[16px] sm:text-[15px] sm:leading-[22px] text-slate-100/90 line-clamp-1 sm:line-clamp-2 max-w-2xl font-devanagari">
                {subtitle}
              </p>
            ) : null}
            {trustRow ? (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[10px] leading-[16px] sm:text-xs font-medium text-teal-100/95">
                {trustRow}
              </div>
            ) : null}
          </div>

          {actions ? (
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              {actions}
            </div>
          ) : null}

          {aside ? (
            <div className="hidden lg:block shrink-0 w-72">
              {aside}
            </div>
          ) : null}
        </div>
      </header>
    )
  }

  return (
    <header
      data-testid="page-header"
      className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4",
        className
      )}
    >
      <div className="min-w-0 space-y-0.5 sm:space-y-1">
        {eyebrow ? (
          <div className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            {eyebrow}
          </div>
        ) : null}
        <h1 className="text-[22px] leading-[28px] sm:text-[28px] sm:leading-[34px] font-bold tracking-tight text-foreground">
          {title}
        </h1>
        {subtitle ? (
          <p className="text-[13px] leading-[19px] sm:text-[15px] sm:leading-[22px] text-muted-foreground line-clamp-2 max-w-3xl font-devanagari">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {actions}
        </div>
      ) : null}
    </header>
  )
}
