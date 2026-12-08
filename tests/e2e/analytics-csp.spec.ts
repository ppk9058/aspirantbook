import { test, expect } from "@playwright/test"

/**
 * Task 2(c): Real production-build CSP verification.
 * Run against `next start -p 3045` built with:
 *   NEXT_PUBLIC_GA_ID=G-TEST123456
 *   NEXT_PUBLIC_CLARITY_ID=clarity1234
 *   NEXT_PUBLIC_ANALYTICS_DEBUG=1
 *
 * Uses route.fulfill (empty 200 JS) for external analytics domains so only CSP
 * (not network abort) can block script execution or beacons.
 */
test.describe("Production CSP check for GA4 + Clarity", () => {
  test("0 CSP violations and window.dataLayer init entries present on /, /books, /pricing", async ({ page }) => {
    const violations: Array<{
      route: string
      violatedDirective: string
      blockedURI: string
    }> = []
    const cspConsoleErrors: string[] = []

    await page.addInitScript(() => {
      ;(window as any).__cspViolations = []
      document.addEventListener("securitypolicyviolation", (e) => {
        ;(window as any).__cspViolations.push({
          violatedDirective: e.violatedDirective,
          blockedURI: e.blockedURI,
        })
      })
    })

    page.on("console", (msg) => {
      if (msg.type() === "error" && /content security policy|csp/i.test(msg.text())) {
        cspConsoleErrors.push(msg.text())
      }
    })

    await page.route("**/*googletagmanager.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript", body: "/* mocked ga4 */" })
    )
    await page.route("**/*google-analytics.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript", body: "" })
    )
    await page.route("**/*clarity.ms/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript", body: "/* mocked clarity */" })
    )
    await page.route("**/*c.bing.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "image/gif", body: "" })
    )

    for (const routePath of ["/", "/books", "/pricing"]) {
      await page.goto(routePath, { waitUntil: "domcontentloaded" })

      // Verify inline init scripts executed and populated window.dataLayer
      await page.waitForFunction(() => {
        const dl = (window as any).dataLayer || []
        return dl.some((e: any) => e && typeof e.length === "number" && e[0] === "config" && e[1] === "G-TEST123456")
      }, { timeout: 10_000 })

      const dataLayer = await page.evaluate(() => (window as any).dataLayer || [])
      const hasJsInit = dataLayer.some((e: any) => e && typeof e.length === "number" && e[0] === "js")
      const hasConfigInit = dataLayer.some(
        (e: any) => e && typeof e.length === "number" && e[0] === "config" && e[1] === "G-TEST123456"
      )
      expect(hasJsInit).toBe(true)
      expect(hasConfigInit).toBe(true)

      const routeViolations = await page.evaluate(() => (window as any).__cspViolations || [])
      for (const v of routeViolations) {
        violations.push({
          route: routePath,
          violatedDirective: v.violatedDirective,
          blockedURI: v.blockedURI,
        })
      }
    }

    expect(violations).toEqual([])
    expect(cspConsoleErrors).toEqual([])
  })
})
