import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Clock,
  FileText,
  MessageSquare,
  Monitor,
  PlayCircle,
  Sparkles,
  Target,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { JourneyAccent, JourneyConfig, JourneyIconKey } from "@/lib/test-series/display-config.shared"

const JOURNEY_ICONS: Record<JourneyIconKey, LucideIcon> = {
  attempt: Monitor,
  discussion: MessageSquare,
  pdf: FileText,
  snapshot: ClipboardCheck,
  rank: Trophy,
  swot: BarChart3,
  video: PlayCircle,
  notes: BookOpen,
  clock: Clock,
  target: Target,
  users: Users,
  sparkles: Sparkles,
}

const ACCENT_STYLES: Record<
  JourneyAccent,
  { badge: string; chip: string; icon: string; border: string; arrow: string }
> = {
  blue: {
    badge: "bg-teal-500 text-white",
    chip: "bg-teal-50 text-teal-800 dark:bg-teal-900/50 dark:text-teal-100",
    icon: "text-teal-500 dark:text-sky-400",
    border: "border-b-teal-500",
    arrow: "bg-teal-500 text-white",
  },
  orange: {
    badge: "bg-orange-500 text-white",
    chip: "bg-orange-50 text-orange-800 dark:bg-orange-900/50 dark:text-orange-100",
    icon: "text-orange-500 dark:text-orange-400",
    border: "border-b-orange-500",
    arrow: "bg-orange-500 text-white",
  },
  emerald: {
    badge: "bg-emerald-600 text-white",
    chip: "bg-emerald-50 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-100",
    icon: "text-emerald-600 dark:text-emerald-400",
    border: "border-b-emerald-600",
    arrow: "bg-emerald-600 text-white",
  },
  violet: {
    badge: "bg-violet-600 text-white",
    chip: "bg-violet-50 text-violet-800 dark:bg-violet-900/50 dark:text-violet-100",
    icon: "text-violet-600 dark:text-violet-400",
    border: "border-b-violet-600",
    arrow: "bg-violet-600 text-white",
  },
}

interface SeriesJourneyStripProps {
  config: JourneyConfig
  className?: string
}

/**
 * Colorful "One Test. Six Steps to Smarter Preparation." band embedded directly
 * in the test series page. Purely presentational (no hooks) so it can be the
 * learner-facing server render AND the live preview inside the studio editor.
 */
export function SeriesJourneyStrip({ config, className }: SeriesJourneyStripProps) {
  if (!config.enabled || config.steps.length === 0) return null

  return (
    <section
      aria-label="How this test series works"
      data-testid="series-journey-strip"
      className={cn(
        "relative overflow-hidden rounded-3xl border border-orange-100 dark:border-slate-800",
        "bg-gradient-to-br from-amber-50 via-orange-50/60 to-sky-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950",
        "px-3 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8",
        className
      )}
    >
      {/* Soft decorative colour blobs (no images) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-orange-200/40 blur-3xl dark:bg-orange-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-teal-200/40 blur-3xl dark:bg-teal-500/10"
      />

      <header className="relative mx-auto mb-5 max-w-3xl text-center sm:mb-7">
        <h2 className="text-lg font-black leading-tight tracking-tight text-gray-900 dark:text-white sm:text-2xl lg:text-3xl">
          <span>{config.heading}</span>
          {config.headingHighlight && (
            <span className="relative ml-1.5 inline-block text-orange-500 sm:ml-2">
              <span className="relative z-10">{config.headingHighlight}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 220 14"
                preserveAspectRatio="none"
                className="absolute -bottom-1.5 left-0 h-2.5 w-full text-orange-400"
              >
                <path
                  d="M4 9 C 60 2, 150 2, 216 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          )}
        </h2>
      </header>

      <ol className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-6">
        {config.steps.map((step, idx) => {
          const Icon = JOURNEY_ICONS[step.icon] || Sparkles
          const style = ACCENT_STYLES[step.accent] || ACCENT_STYLES.blue
          return (
            <li key={step.id} data-testid="series-journey-step" className="relative min-w-0">
              <div
                className={cn(
                  "flex h-full flex-col overflow-hidden rounded-2xl border border-b-4 border-gray-200/80 bg-white shadow-sm transition-all",
                  "hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900",
                  style.border
                )}
              >
                <div className="flex items-center justify-between gap-2 p-3 pb-0 sm:px-3 sm:pt-3">
                  <span
                    className={cn(
                      "rounded-lg px-2 py-1 text-[11px] font-black leading-none tabular-nums sm:text-xs",
                      style.badge
                    )}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {step.badge && (
                    <span
                      className={cn(
                        "max-w-[68%] truncate rounded-full px-2 py-0.5 text-right text-[10px] font-bold leading-tight",
                        style.chip
                      )}
                      title={step.badge}
                    >
                      {step.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 items-start gap-3 p-3 sm:flex-col sm:items-center sm:gap-2 sm:px-3 sm:pb-4 sm:pt-2 sm:text-center">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gray-50 dark:bg-slate-800 sm:h-14 sm:w-14">
                    <Icon
                      className={cn("h-6 w-6 sm:h-8 sm:w-8", style.icon)}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-black leading-snug text-gray-900 dark:text-white sm:text-[15px]">
                      {step.title}
                    </h3>
                    {step.description && (
                      <p className="mt-0.5 break-words text-[11px] leading-relaxed text-gray-600 dark:text-slate-300 sm:mt-1 sm:text-xs">
                        {step.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {idx < config.steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -right-[17px] top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full ring-2 ring-amber-50 dark:ring-slate-900 2xl:flex",
                    style.arrow
                  )}
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
