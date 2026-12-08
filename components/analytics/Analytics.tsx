"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Script from "next/script"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { usePassStatus } from "@/lib/auth/usePassStatus"
import { getAnalyticsConfig } from "@/lib/analytics/config"
import { isSensitivePath, mapPathToFeature } from "@/lib/analytics/routes"
import { secondsToBucket, trackEvent, trackPageView } from "@/lib/analytics/events"

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    clarity?: (...args: unknown[]) => void
  }
}

const SCROLL_THRESHOLDS = [25, 50, 75, 100] as const

function AnalyticsInner() {
  const pathname = usePathname() || "/"
  const { data: session } = useSession()
  const passStatus = usePassStatus()

  const config = getAnalyticsConfig({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
    NEXT_PUBLIC_CLARITY_ID: process.env.NEXT_PUBLIC_CLARITY_ID,
    NEXT_PUBLIC_ANALYTICS_DEBUG: process.env.NEXT_PUBLIC_ANALYTICS_DEBUG,
  })

  const sensitive = isSensitivePath(pathname)
  const [hasVisitedNonSensitive, setHasVisitedNonSensitive] = useState(!sensitive)

  useEffect(() => {
    if (!sensitive && !hasVisitedNonSensitive) {
      setHasVisitedNonSensitive(true)
    }
  }, [sensitive, hasVisitedNonSensitive])

  const userType = passStatus.hasActivePass
    ? "pass"
    : session?.user
      ? "logged_in"
      : "guest"

  // Track route changes: Clarity start/stop & tags, GA4 manual page_view, Pricing pass_page_view
  const lastTrackedPathRef = useRef<string | null>(null)
  const clarityStoppedRef = useRef(false)
  useEffect(() => {
    if (!config.enabled || !hasVisitedNonSensitive) return

    if (sensitive) {
      clarityStoppedRef.current = true
      try {
        window.clarity?.("stop")
      } catch {
        // ignore
      }
      lastTrackedPathRef.current = pathname
      return
    }

    const feature = mapPathToFeature(pathname)

    try {
      if (clarityStoppedRef.current) {
        window.clarity?.("start")
        clarityStoppedRef.current = false
      }
      window.clarity?.("set", "feature", feature)
      window.clarity?.("set", "user_type", userType)
    } catch {
      // ignore
    }

    if (lastTrackedPathRef.current !== pathname) {
      lastTrackedPathRef.current = pathname
      trackPageView(pathname)
      if (pathname === "/pricing") {
        trackEvent("pass_page_view", { source: "pricing" })
      }
    }
  }, [config.enabled, hasVisitedNonSensitive, pathname, sensitive, userType])

  // Update Clarity user_type tag if session/pass status resolves after initial mount
  useEffect(() => {
    if (!config.clarityId || sensitive) return
    try {
      window.clarity?.("set", "user_type", userType)
    } catch {
      // ignore
    }
  }, [config.clarityId, sensitive, userType])

  // Active-time and scroll-depth tracker (non-sensitive pages only)
  useEffect(() => {
    if (!config.gaId || sensitive) return

    const feature = mapPathToFeature(pathname)
    let activeSeconds = 0
    let lastActivityAt = Date.now()
    let hiddenTimer: ReturnType<typeof setTimeout> | null = null
    const firedDepths = new Set<number>()

    const flushTime = () => {
      if (activeSeconds <= 0) return
      const bucket = secondsToBucket(activeSeconds)
      activeSeconds = 0
      trackEvent("feature_time", {
        feature,
        seconds_bucket: bucket,
        transport_type: "beacon",
      })
    }

    const markActivity = () => {
      lastActivityAt = Date.now()
    }

    const checkScrollDepth = () => {
      markActivity()
      const doc = document.documentElement
      const scrollHeight = doc.scrollHeight || 0
      if (scrollHeight <= 0) return
      const pct = Math.min(
        100,
        Math.round(((window.scrollY + window.innerHeight) / scrollHeight) * 100)
      )
      for (const threshold of SCROLL_THRESHOLDS) {
        if (pct >= threshold && !firedDepths.has(threshold)) {
          firedDepths.add(threshold)
          trackEvent("feature_scroll", { feature, depth: threshold })
        }
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (!hiddenTimer) {
          hiddenTimer = setTimeout(() => {
            hiddenTimer = null
            flushTime()
          }, 60_000)
        }
      } else {
        markActivity()
        if (hiddenTimer) {
          clearTimeout(hiddenTimer)
          hiddenTimer = null
        }
      }
    }

    const intervalId = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastActivityAt <= 30_000
      ) {
        activeSeconds += 1
      }
    }, 1000)

    window.addEventListener("scroll", checkScrollDepth, { passive: true })
    window.addEventListener("click", markActivity, { passive: true })
    window.addEventListener("keydown", markActivity, { passive: true })
    window.addEventListener("pointermove", markActivity, { passive: true })
    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("pagehide", flushTime)

    return () => {
      clearInterval(intervalId)
      if (hiddenTimer) clearTimeout(hiddenTimer)
      window.removeEventListener("scroll", checkScrollDepth)
      window.removeEventListener("click", markActivity)
      window.removeEventListener("keydown", markActivity)
      window.removeEventListener("pointermove", markActivity)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("pagehide", flushTime)
      flushTime()
    }
  }, [config.gaId, pathname, sensitive])

  // Generic delegated click listener for [data-track]
  useEffect(() => {
    if (!config.gaId) return

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      const el = target?.closest?.("[data-track]") as HTMLElement | null
      if (!el) return

      const eventName = el.getAttribute("data-track")
      if (!eventName) return

      const params: Record<string, string> = {}
      const featureAttr = el.getAttribute("data-track-feature")
      const itemAttr = el.getAttribute("data-track-item")
      const locationAttr = el.getAttribute("data-track-location")
      const actionAttr = el.getAttribute("data-track-action")
      const sourceAttr = el.getAttribute("data-track-source")

      if (featureAttr) params.feature = featureAttr
      else params.feature = mapPathToFeature(pathname)

      if (itemAttr) params.item = itemAttr
      if (locationAttr) params.location = locationAttr
      if (actionAttr) params.action = actionAttr
      if (sourceAttr) params.source = sourceAttr

      trackEvent(eventName, params)
    }

    document.addEventListener("click", handleClick, { passive: true })
    return () => document.removeEventListener("click", handleClick)
  }, [config.gaId, pathname])

  if (!config.enabled || !hasVisitedNonSensitive) {
    return null
  }

  return (
    <>
      {config.gaId && (
        <>
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
window.gtag('js', new Date());
window.gtag('config', '${config.gaId}', {
  send_page_view: false,
  anonymize_ip: true,
  allow_google_signals: false,
  allow_ad_personalization_signals: false
});`}
          </Script>
          <Script
            id="ga4-src"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${config.gaId}`}
          />
        </>
      )}

      {config.clarityId && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${config.clarityId}");`}
        </Script>
      )}
    </>
  )
}

export default function Analytics() {
  return (
    <Suspense fallback={null}>
      <AnalyticsInner />
    </Suspense>
  )
}
