/**
 * Shared pure helpers/types for the per-series landing content (six-step
 * journey band + hero display extras). Safe to import from client components:
 * no server or database imports live here.
 */

export const SERIES_DISPLAY_CONFIG_PREFIX = "test-series-display:"

export const MAX_JOURNEY_STEPS = 12

export const JOURNEY_ICON_KEYS = [
  "attempt",
  "discussion",
  "pdf",
  "snapshot",
  "rank",
  "swot",
  "video",
  "notes",
  "clock",
  "target",
  "users",
  "sparkles",
] as const

export type JourneyIconKey = (typeof JOURNEY_ICON_KEYS)[number]

export const JOURNEY_ICON_OPTIONS: { value: JourneyIconKey; label: string }[] = [
  { value: "attempt", label: "Attempt (laptop/test)" },
  { value: "discussion", label: "Live Discussion (faculty)" },
  { value: "pdf", label: "Explanation PDF (document)" },
  { value: "snapshot", label: "The Snapshot (checklist)" },
  { value: "rank", label: "Your Rank (trophy)" },
  { value: "swot", label: "SWOT Analysis (chart)" },
  { value: "video", label: "Video (play)" },
  { value: "notes", label: "Notes (book)" },
  { value: "clock", label: "Timing (clock)" },
  { value: "target", label: "Target (bullseye)" },
  { value: "users", label: "Batch / Users" },
  { value: "sparkles", label: "Highlights (sparkles)" },
]

export const JOURNEY_ACCENT_KEYS = ["blue", "orange", "emerald", "violet"] as const

export type JourneyAccent = (typeof JOURNEY_ACCENT_KEYS)[number]

export const JOURNEY_ACCENT_OPTIONS: { value: JourneyAccent; label: string }[] = [
  { value: "blue", label: "Navy Blue" },
  { value: "orange", label: "Orange" },
  { value: "emerald", label: "Emerald" },
  { value: "violet", label: "Violet" },
]

export interface JourneyStep {
  id: string
  badge: string
  title: string
  description: string
  icon: JourneyIconKey
  accent: JourneyAccent
}

export interface JourneyConfig {
  enabled: boolean
  heading: string
  headingHighlight: string
  steps: JourneyStep[]
}

export interface HeroConfig {
  /** Top-left ribbon label, e.g. "ONLINE". Empty string hides it. */
  ribbonText: string
  /** Top-right badge label, e.g. "NEW". Empty string hides it. */
  badgeText: string
  /** Optional override for the discount pill. Leave empty to auto-compute from price/originalPrice. */
  discountLabel: string
  /** Label for the secondary "Explore" CTA. Empty string hides the button. */
  exploreLabel: string
}

export interface SeriesDisplayConfig {
  journey: JourneyConfig
  hero: HeroConfig
}

const DEFAULT_JOURNEY_STEPS: JourneyStep[] = [
  {
    id: "step-attempt",
    badge: "3:00 PM",
    title: "Attempt",
    description: "Take the test online or offline.",
    icon: "attempt",
    accent: "blue",
  },
  {
    id: "step-discussion",
    badge: "7:00 PM",
    title: "Live Discussion",
    description: "Discuss questions with expert faculty.",
    icon: "discussion",
    accent: "orange",
  },
  {
    id: "step-pdf",
    badge: "On the Portal",
    title: "Explanation PDF",
    description: "Detailed solutions with PYQ links.",
    icon: "pdf",
    accent: "blue",
  },
  {
    id: "step-snapshot",
    badge: "On the Portal",
    title: "The Snapshot",
    description: "A crisp 1-2 page revision summary.",
    icon: "snapshot",
    accent: "orange",
  },
  {
    id: "step-rank",
    badge: "After Every Test",
    title: "Your Rank",
    description: "Track your marks-based ranking.",
    icon: "rank",
    accent: "blue",
  },
  {
    id: "step-swot",
    badge: "On Our Tech Platform",
    title: "SWOT Analysis",
    description: "See strengths and gaps by subject.",
    icon: "swot",
    accent: "orange",
  },
]

export const DEFAULT_JOURNEY_CONFIG: JourneyConfig = {
  enabled: true,
  heading: "One Test. Six Steps to",
  headingHighlight: "Smarter Preparation.",
  steps: DEFAULT_JOURNEY_STEPS,
}

export const DEFAULT_HERO_CONFIG: HeroConfig = {
  ribbonText: "ONLINE",
  badgeText: "NEW",
  discountLabel: "",
  exploreLabel: "EXPLORE",
}

export const DEFAULT_SERIES_DISPLAY_CONFIG: SeriesDisplayConfig = {
  journey: DEFAULT_JOURNEY_CONFIG,
  hero: DEFAULT_HERO_CONFIG,
}

export function seriesDisplayConfigKey(seriesId: string): string {
  return `${SERIES_DISPLAY_CONFIG_PREFIX}${seriesId}`
}

/** Deep copy of the built-in defaults so callers never mutate module state. */
export function cloneDefaultSeriesDisplayConfig(): SeriesDisplayConfig {
  return {
    journey: {
      ...DEFAULT_JOURNEY_CONFIG,
      steps: DEFAULT_JOURNEY_STEPS.map((s) => ({ ...s })),
    },
    hero: { ...DEFAULT_HERO_CONFIG },
  }
}

function clampText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, maxLength)
}

function sanitizeIcon(value: unknown, fallback: JourneyIconKey): JourneyIconKey {
  return typeof value === "string" && (JOURNEY_ICON_KEYS as readonly string[]).includes(value)
    ? (value as JourneyIconKey)
    : fallback
}

function sanitizeAccent(value: unknown, fallback: JourneyAccent): JourneyAccent {
  return typeof value === "string" && (JOURNEY_ACCENT_KEYS as readonly string[]).includes(value)
    ? (value as JourneyAccent)
    : fallback
}

function sanitizeStepId(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback
  const cleaned = value.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64)
  return cleaned || fallback
}

function normalizeJourneySteps(raw: unknown): JourneyStep[] {
  if (!Array.isArray(raw)) return DEFAULT_JOURNEY_STEPS.map((s) => ({ ...s }))

  const usedIds = new Set<string>()
  const steps: JourneyStep[] = []

  raw.slice(0, MAX_JOURNEY_STEPS).forEach((item, idx) => {
    if (!item || typeof item !== "object") return
    const entry = item as Record<string, unknown>
    const title = clampText(entry.title, 80)
    if (!title) return

    let id = sanitizeStepId(entry.id, `step-${idx + 1}`)
    if (usedIds.has(id)) {
      let suffix = 2
      while (usedIds.has(`${id}-${suffix}`)) suffix += 1
      id = `${id}-${suffix}`
    }
    usedIds.add(id)

    steps.push({
      id,
      badge: clampText(entry.badge, 40),
      title,
      description: clampText(entry.description, 300),
      icon: sanitizeIcon(entry.icon, DEFAULT_JOURNEY_STEPS[idx % DEFAULT_JOURNEY_STEPS.length].icon),
      accent: sanitizeAccent(
        entry.accent,
        DEFAULT_JOURNEY_STEPS[idx % DEFAULT_JOURNEY_STEPS.length].accent
      ),
    })
  })

  return steps
}

/**
 * Coerces any stored/user-supplied payload into a valid config. Unknown or
 * missing keys fall back to the defaults; invalid steps are dropped rather
 * than persisted.
 */
export function normalizeSeriesDisplayConfig(raw: unknown): SeriesDisplayConfig {
  const defaults = cloneDefaultSeriesDisplayConfig()
  if (!raw || typeof raw !== "object") return defaults

  const source = raw as Record<string, unknown>
  const rawJourney =
    source.journey && typeof source.journey === "object"
      ? (source.journey as Record<string, unknown>)
      : {}
  const rawHero =
    source.hero && typeof source.hero === "object" ? (source.hero as Record<string, unknown>) : {}

  return {
    journey: {
      enabled:
        typeof rawJourney.enabled === "boolean" ? rawJourney.enabled : defaults.journey.enabled,
      heading:
        typeof rawJourney.heading === "string"
          ? rawJourney.heading.trim().slice(0, 140)
          : defaults.journey.heading,
      headingHighlight:
        typeof rawJourney.headingHighlight === "string"
          ? rawJourney.headingHighlight.trim().slice(0, 140)
          : defaults.journey.headingHighlight,
      steps: normalizeJourneySteps(rawJourney.steps),
    },
    hero: {
      ribbonText:
        typeof rawHero.ribbonText === "string"
          ? clampText(rawHero.ribbonText, 24)
          : defaults.hero.ribbonText,
      badgeText:
        typeof rawHero.badgeText === "string"
          ? clampText(rawHero.badgeText, 24)
          : defaults.hero.badgeText,
      discountLabel:
        typeof rawHero.discountLabel === "string"
          ? clampText(rawHero.discountLabel, 80)
          : defaults.hero.discountLabel,
      exploreLabel:
        typeof rawHero.exploreLabel === "string"
          ? clampText(rawHero.exploreLabel, 24)
          : defaults.hero.exploreLabel,
    },
  }
}

/** Rounded discount percentage when originalPrice > price, otherwise null. */
export function computeDiscountPercent(
  price: number | null | undefined,
  originalPrice: number | null | undefined
): number | null {
  if (typeof price !== "number" || typeof originalPrice !== "number") return null
  if (price <= 0 || originalPrice <= price) return null
  const pct = Math.round(((originalPrice - price) / originalPrice) * 100)
  return pct > 0 ? pct : null
}

/** Resolves the discount pill text: explicit override wins, otherwise auto-computed. */
export function resolveDiscountLabel(
  config: HeroConfig,
  price: number | null | undefined,
  originalPrice: number | null | undefined
): string | null {
  const override = config.discountLabel?.trim()
  if (override) return override
  const pct = computeDiscountPercent(price, originalPrice)
  return pct ? `Discount of ${pct}% applied` : null
}
