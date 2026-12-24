import React from "react"
import { cn } from "@/lib/utils"

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description: string
  actions?: React.ReactNode
  variant?: "empty" | "filtered"
  className?: string
  testId?: string
}

/**
 * Shared empty state card.
 * Callers must distinguish variant="empty" (no content published yet) from
 * variant="filtered" (active search/filter returned zero matches).
 */
export function EmptyState({
  icon,
  title,
  description,
  actions,
  variant = "empty",
  className,
  testId,
}: EmptyStateProps) {
  return (
    <div
      data-testid={testId}
      data-empty-variant={variant}
      className={cn(
        "rounded-2xl border border-border bg-card text-card-foreground px-5 py-8 sm:p-10 text-center shadow-xs space-y-3",
        className
      )}
    >
      {icon ? (
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground border border-border">
          {icon}
        </div>
      ) : null}
      <div className="space-y-1 max-w-md mx-auto">
        <h3 className="text-[16px] leading-[22px] font-bold text-foreground">{title}</h3>
        <p className="text-[13px] leading-[19px] sm:text-sm text-muted-foreground font-devanagari">
          {description}
        </p>
      </div>
      {actions ? (
        <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  )
}
