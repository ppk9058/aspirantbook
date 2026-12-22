import { cn } from "@/lib/utils"

/**
 * Pure (server-safe) style helper for horizontal chip items.
 * Kept separate from the client ChipScroller wrapper so Server Components
 * (e.g. /question-answer) can compute chip classes without crossing the RSC boundary.
 */
export function chipClassName(active: boolean) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 min-h-[44px] sm:min-h-[36px] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
    active
      ? "bg-primary text-primary-foreground border-primary shadow-xs"
      : "bg-card text-foreground border-border hover:bg-muted"
  )
}
