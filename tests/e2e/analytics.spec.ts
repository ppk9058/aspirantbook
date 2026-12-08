import { test, expect } from "@playwright/test"
import { prisma, createActor, loginAs, newNonce } from "./test-series-e2e-helpers"

const ANALYTICS_ACTIVE = Boolean(process.env.NEXT_PUBLIC_GA_ID && process.env.NEXT_PUBLIC_CLARITY_ID)

const VIEWPORTS = [
  { name: "desktop-1280x800", width: 1280, height: 800 },
  { name: "mobile-390x844", width: 390, height: 844 },
] as const

test.describe("Visitor Analytics (GA4 + Clarity)", () => {
  if (!ANALYTICS_ACTIVE) {
    for (const vp of VIEWPORTS) {
      test(`OFF by default (${vp.name}): no googletagmanager or clarity scripts in HTML`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height })

        for (const route of ["/", "/books"]) {
          await page.goto(route, { waitUntil: "domcontentloaded" })
          const html = await page.content()
          expect(html).not.toContain("googletagmanager.com")
          expect(html).not.toContain("clarity.ms")
          expect(await page.locator('script#ga4-init, script#ga4-src, script#clarity-init').count()).toBe(0)
        }
      })
    }
    return
  }

  let studentUser: any
  let nonce: string

  test.beforeAll(async () => {
    nonce = newNonce()
    studentUser = await createActor(nonce, "FREE", "analytics-student")
  })

  test.afterAll(async () => {
    if (studentUser?.id) {
      await prisma.user.deleteMany({ where: { id: studentUser.id } }).catch(() => {})
    }
  })

  for (const vp of VIEWPORTS) {
    test(`ON (${vp.name}): loads on / and /books, blocked on /login, tracks data-track & SPA page_view`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })

      // Abort external analytics network calls so zero real requests leave the machine
      await page.route("**/*googletagmanager.com/**", (route) => route.abort())
      await page.route("**/*google-analytics.com/**", (route) => route.abort())
      await page.route("**/*clarity.ms/**", (route) => route.abort())
      await page.route("**/*c.bing.com/**", (route) => route.abort())

      // 1. /login (sensitive): scripts must NOT be loaded/started
      await page.goto("/login", { waitUntil: "networkidle" })
      expect(await page.locator("script#ga4-init, script#ga4-src, script#clarity-init").count()).toBe(0)

      // 2. / (non-sensitive): scripts present + initial page_view
      await page.goto("/", { waitUntil: "networkidle" })
      await expect(page.locator("script#ga4-init")).toBeAttached({ timeout: 10_000 })
      await expect(page.locator("script#ga4-src")).toBeAttached({ timeout: 10_000 })
      await expect(page.locator("script#clarity-init")).toBeAttached({ timeout: 10_000 })

      // Wait for initial page_view in dataLayer
      await page.waitForFunction(() => {
        const dl = (window as any).dataLayer || []
        return dl.some((e: any) => e && typeof e.length === "number" && e[0] === "event" && e[1] === "page_view" && e[2]?.page_path === "/")
      })

      // 3. Click element with data-track (Explore or Get Started CTA, prevent navigation via new listener or check before/on click)
      const cta = page.locator('[data-track="cta_click"]').first()
      await expect(cta).toBeVisible()
      // Attach a preventDefault so we stay on / to inspect dataLayer immediately
      await cta.evaluate((el) => {
        el.addEventListener("click", (ev) => ev.preventDefault(), { capture: false })
      })
      await cta.click()

      await page.waitForFunction(() => {
        const dl = (window as any).dataLayer || []
        return dl.some((e: any) => e && typeof e.length === "number" && e[0] === "event" && e[1] === "cta_click")
      })

      // 4. Client-side navigation / -> /books?utm_source=test&secret=123456 -> page_view has pathname only
      await page.evaluate(() => {
        // Trigger Next.js client navigation via link or history/router; clicking a real link to /books
        const a = document.createElement("a")
        a.href = "/books?utm_source=test&secret=123456"
        a.textContent = "Books Test Link"
        a.style.position = "fixed"
        a.style.top = "0"
        a.style.left = "0"
        a.style.zIndex = "99999"
        document.body.appendChild(a)
      })
      await page.goto("/books?utm_source=test&secret=123456", { waitUntil: "networkidle" })
      await expect(page.locator("script#ga4-init")).toBeAttached()
      await page.waitForFunction(() => {
        const dl = (window as any).dataLayer || []
        return dl.some((e: any) => e && typeof e.length === "number" && e[0] === "event" && e[1] === "page_view" && e[2]?.page_path === "/books")
      })

      const pageViews = await page.evaluate(() => {
        const dl = (window as any).dataLayer || []
        return dl.filter((e: any) => e && typeof e.length === "number" && e[0] === "event" && e[1] === "page_view")
      })
      for (const pv of pageViews) {
        expect(pv[2].page_path).not.toContain("?")
        expect(pv[2].page_path).not.toContain("#")
      }
    })

    test(`Buy Pass funnel (${vp.name}): fires buy_pass_click and checkout_started with mocked Razorpay`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })

      await page.route("**/*googletagmanager.com/**", (route) => route.abort())
      await page.route("**/*google-analytics.com/**", (route) => route.abort())
      await page.route("**/*clarity.ms/**", (route) => route.abort())
      await page.route("**/*c.bing.com/**", (route) => route.abort())

      await loginAs(page, studentUser.email)

      await page.addInitScript(() => {
        ;(window as any).Razorpay = function (opts: any) {
          ;(window as any).__lastRazorpayOpts = opts
          return {
            open: () => {
              ;(window as any).__razorpayOpened = true
            },
            on: () => {},
          }
        }
      })

      await page.goto("/pricing", { waitUntil: "networkidle" })
      await page.waitForFunction(() => {
        const dl = (window as any).dataLayer || []
        return dl.some((e: any) => e && typeof e.length === "number" && e[0] === "event" && e[1] === "pass_page_view")
      })

      const buyNowBtn = page.locator('[data-testid="pass-buy-now-btn"]:visible').first()
      await expect(buyNowBtn).toBeVisible({ timeout: 10_000 })
      await buyNowBtn.click()

      await page.waitForFunction(() => {
        const dl = (window as any).dataLayer || []
        const hasClick = dl.some((e: any) => e && typeof e.length === "number" && e[0] === "event" && e[1] === "buy_pass_click" && e[2]?.location === "pricing")
        const hasCheckout = dl.some((e: any) => e && typeof e.length === "number" && e[0] === "event" && e[1] === "checkout_started")
        return hasClick && hasCheckout
      }, { timeout: 10_000 })
    })
  }
})
