/**
 * Verified content update dates used as sitemap `lastmod` values.
 *
 * Every timestamp comes from the git commit that last changed the page/content
 * (`git log -1 --format=%cI -- <path>`) or, for files changed in the current
 * work, the real UTC timestamp of the edit. Never use `new Date()` at request
 * time for sitemap lastmod: that tells crawlers every URL changed on every
 * request/deploy even when the content did not. If a date is unknown, omit
 * `lastModified` instead of fabricating one.
 */
export const CONTENT_DATES = {
  /** app/page.tsx — updated 2026-12-28 for crawlable /bpsc link. */
  home: "2026-12-28T04:58:49.000Z",
  about: "2026-11-15T00:40:10.000Z",
  contact: "2026-11-15T00:40:10.000Z",
  courses: "2026-11-28T09:35:36.000Z",
  books: "2026-11-15T00:40:10.000Z",
  testSeries: "2026-12-22T00:19:33.000Z",
  tutorials: "2026-12-24T04:51:09.000Z",
  currentAffairsQuizzes: "2026-12-22T01:39:11.000Z",
  /** app/bpsc/page.tsx — commit cb11ae45f (2026-12-27T21:26:25Z). */
  bpscHub: "2026-12-27T21:26:25.000Z",
  pyqs: "2026-12-22T00:24:50.000Z",
  /** Solved-paper pages updated 2026-12-28 for metadata/internal links/perf. */
  pyq70thSolved: "2026-12-28T04:58:49.000Z",
  pyq71stSolved: "2026-12-28T04:58:49.000Z",
  practice: "2026-11-09T17:53:05.000Z",
  shipping: "2026-11-28T09:35:36.000Z",
  terms: "2026-11-28T09:35:36.000Z",
  privacy: "2026-11-15T00:40:10.000Z",
  refund: "2026-11-28T09:35:36.000Z",
  pricing: "2026-11-28T09:35:36.000Z",
  /** app/question-answer/page.tsx — updated 2026-12-28 with BPSC hub links. */
  questionAnswerHub: "2026-12-28T04:58:49.000Z",
  /** BPSC practice-set views updated 2026-12-28 with hub/sibling links. */
  bpsc70thPracticeSets: "2026-12-28T04:58:49.000Z",
  bpsc71stPracticeSets: "2026-12-28T04:58:49.000Z",
  /** Exam hubs — updated 2026-12-28 with BPSC solved-paper/set cross-links. */
  questionAnswerExamHub: "2026-12-28T04:58:49.000Z",
  /** Date when the 30 BPSC practice-set routes and hub coverage were published. */
  bpscSetsPublished: "2026-12-28T04:28:30.000Z",
} as const

/**
 * Converts a real DB/string timestamp into a valid Date for sitemap output.
 * Returns undefined when no valid date is available so callers omit lastmod
 * rather than fabricating "now".
 */
export function toSitemapDate(value?: Date | string | null): Date | undefined {
  if (!value) return undefined
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

/** Returns a spreadable `{ lastModified }` fragment only when a valid date exists. */
export function sitemapLastMod(value?: Date | string | null): { lastModified?: Date } {
  const date = toSitemapDate(value)
  return date ? { lastModified: date } : {}
}
