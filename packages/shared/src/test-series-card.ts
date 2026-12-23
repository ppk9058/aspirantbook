/**
 * Shared pure helpers for the learner-facing test-series cards and pricing.
 * Used by web (Next.js) and the Expo mobile app so both surfaces render the
 * same kicker, bullets, discount label and lock state.
 */

export const TEST_TYPE_KICKER_LABELS: Record<string, string> = {
  FULL_MOCK: "FULL-LENGTH MOCK TEST",
  "FULL MOCK": "FULL-LENGTH MOCK TEST",
  FULL_TEST: "FULL-LENGTH TEST",
  "FULL TEST": "FULL-LENGTH TEST",
  CHAPTER: "CHAPTER TEST",
  CHAPTER_TEST: "CHAPTER TEST",
  SECTIONAL: "SECTIONAL TEST",
  SECTIONAL_TEST: "SECTIONAL TEST",
  PYQ: "PREVIOUS YEAR PAPER",
  PREVIOUS_YEAR: "PREVIOUS YEAR PAPER",
  LIVE_SPEED: "LIVE SPEED TEST",
  CURRENT_AFFAIRS: "CURRENT AFFAIRS QUIZ",
  DAILY_QUIZ: "DAILY QUIZ",
};

export function formatTestTypeKicker(testType?: string | null): string {
  const raw = (testType || "FULL_MOCK").trim();
  if (!raw) return TEST_TYPE_KICKER_LABELS.FULL_MOCK;
  const normalized = raw.toUpperCase().replace(/\s+/g, "_");
  return (
    TEST_TYPE_KICKER_LABELS[normalized] ||
    TEST_TYPE_KICKER_LABELS[raw.toUpperCase()] ||
    raw.replace(/[_-]+/g, " ").toUpperCase()
  );
}

/**
 * Two short bullets shown on every test card (matching the approved card
 * design). Derived from the series exam so they stay relevant without adding
 * a new per-test database column.
 */
export function resolveTestCardBullets(
  examName?: string | null,
  category?: string | null
): [string, string] {
  const raw = (examName || category || "").trim();
  const base = raw.replace(/\s+exam$/i, "").trim();
  if (!base) {
    return [
      "Strict previous-year pattern",
      "Designed as probable questions for the final exam",
    ];
  }
  return [
    `Strict ${base} PYQ patterns`,
    `Designed as probable ${base} questions can be asked in final exam`,
  ];
}

/**
 * Length-aware title size bucket for the single-line test card title.
 * Long titles shrink instead of wrapping to a second line.
 */
export type TestCardTitleSize = "default" | "compact" | "small" | "tiny";

export function resolveTestCardTitleSize(title?: string | null): TestCardTitleSize {
  const length = (title || "").trim().length;
  if (length <= 24) return "default";
  if (length <= 36) return "compact";
  if (length <= 50) return "small";
  return "tiny";
}

/** Rounded discount percentage when originalPrice > price, otherwise null. */
export function computeDiscountPercent(
  price: number | null | undefined,
  originalPrice: number | null | undefined
): number | null {
  if (typeof price !== "number" || typeof originalPrice !== "number") return null;
  if (price <= 0 || originalPrice <= price) return null;
  const pct = Math.round(((originalPrice - price) / originalPrice) * 100);
  return pct > 0 ? pct : null;
}

/** Resolves the discount pill text: explicit override wins, otherwise auto-computed. */
export function resolveDiscountLabel(
  config: { discountLabel?: string | null },
  price: number | null | undefined,
  originalPrice: number | null | undefined
): string | null {
  const override = config.discountLabel?.trim();
  if (override) return override;
  const pct = computeDiscountPercent(price, originalPrice);
  return pct ? `Discount of ${pct}% applied` : null;
}

export function isTestFreeForViewer(input: {
  isFree?: boolean | null;
  accessMode?: string | null;
  seriesIsFree?: boolean | null;
}): boolean {
  return Boolean(input.isFree || input.accessMode === "FREE" || input.seriesIsFree);
}

export function isTestLockedForViewer(input: {
  isFree?: boolean | null;
  accessMode?: string | null;
  seriesIsFree?: boolean | null;
  isEnrolled?: boolean | null;
  hasActivePass?: boolean | null;
}): boolean {
  if (isTestFreeForViewer(input)) return false;
  return !(input.isEnrolled || input.hasActivePass);
}
