/**
 * Safe client-side GA4 event helper.
 * Guarded against SSR and missing gtag so calls never throw.
 */
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export function trackGaEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (typeof window === "undefined") return
  if (typeof window.gtag !== "function") return
  try {
    window.gtag("event", eventName, params)
  } catch {
    // Analytics errors must never interrupt user flows
  }
}
