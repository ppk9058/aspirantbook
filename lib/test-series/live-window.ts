/**
 * Pure helpers for the live-test window on the test-series detail page.
 *
 * The time-of-day label is formatted in Asia/Kolkata (the audience's timezone)
 * instead of the runtime default, so a server render (UTC) and a browser render
 * (IST) produce the exact same string. This removes a hydration mismatch risk
 * for live tests.
 */

export const IST_TIME_ZONE = "Asia/Kolkata"

/** True while `nowMs` is before the live test's end time. */
export function isLiveWindowActive(
  liveEndAt: string | null | undefined,
  nowMs: number
): boolean {
  if (!liveEndAt) return false
  const end = new Date(liveEndAt).getTime()
  if (Number.isNaN(end)) return false
  return nowMs < end
}

/** Formats a live test's end time in IST (e.g. "3:30 pm"), or "" when invalid. */
export function formatLiveEndTime(liveEndAt: string | null | undefined): string {
  if (!liveEndAt) return ""
  const date = new Date(liveEndAt)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date)
}
