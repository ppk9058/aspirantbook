import { test, expect, type Page } from "@playwright/test"

const SOLVED_70 = "/pyqs/70th-bpsc-prelims-solved"
const SOLVED_71 = "/pyqs/71st-bpsc-prelims-solved"
const SET_70_1 = "/question-answer/70th-bpsc-prelims/set-1"
const QA_BPSC = "/question-answer/bpsc"

async function installGtagCapture(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __events?: unknown[][]; gtag?: (...args: unknown[]) => void }
    w.__events = []
    w.gtag = (...args: unknown[]) => {
      w.__events?.push(args)
    }
  })
}

async function hasTrackedEvent(
  page: Page,
  eventName: string,
  expected: Record<string, string | number | boolean>
) {
  return page.evaluate(
    ({ eventName, expected }) => {
      const w = window as unknown as { __events?: unknown[][] }
      const list = w.__events || []
      return list.some(
        (entry) =>
          entry[0] === "event" &&
          entry[1] === eventName &&
          Object.entries(expected).every(
            ([key, value]) =>
              ((entry[2] as Record<string, unknown> | undefined) || {})[key] === value
          )
      )
    },
    { eventName, expected }
  )
}

function sitemapEntries(xml: string): Array<[string, string | undefined]> {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => {
    const block = match[1]
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1] || ""
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]
    return [loc, lastmod] as [string, string | undefined]
  })
}

test.describe("BPSC SEO growth: stable sitemaps, social metadata, internal links, analytics", () => {
  test("sitemaps expose real stable lastmod dates and never request-time dates", async ({
    request,
  }) => {
    const res = await request.get("/sitemap.xml")
    expect(res.status()).toBe(200)
    const xml = await res.text()
    const entries = sitemapEntries(xml)
    const byPath = new Map(
      entries.map(([loc, lastmod]) => [new URL(loc).pathname, lastmod] as const)
    )

    expect(byPath.get("/")).toBe("2026-12-28T04:58:49.000Z")
    expect(byPath.get(SOLVED_70)).toBe("2026-12-28T04:58:49.000Z")
    expect(byPath.get(SOLVED_71)).toBe("2026-12-28T04:58:49.000Z")
    expect(entries.some(([loc]) => loc.endsWith(SOLVED_70))).toBe(true)
    expect(entries.some(([loc]) => loc.endsWith(SOLVED_71))).toBe(true)

    const qaRes = await request.get("/question-answer/sitemap.xml")
    expect(qaRes.status()).toBe(200)
    const qaXml = await qaRes.text()
    const qaByPath = new Map(
      sitemapEntries(qaXml).map(([loc, lastmod]) => [new URL(loc).pathname, lastmod] as const)
    )
    expect(qaByPath.get("/question-answer")).toBe("2026-12-28T04:58:49.000Z")
    expect(qaByPath.get("/question-answer/70th-bpsc-prelims/set-1")).toBe(
      "2026-12-28T04:58:49.000Z"
    )
    expect(qaByPath.get("/question-answer/71st-bpsc-prelims/set-15")).toBe(
      "2026-12-28T04:58:49.000Z"
    )

    // A second request returns the same lastmod values (never request time).
    const secondXml = await (await request.get("/sitemap.xml")).text()
    expect(sitemapEntries(secondXml)).toEqual(entries)
  })

  test("homepage exposes crawlable /bpsc links", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" })
    const links = page.locator('a[href="/bpsc"]')
    expect(await links.count()).toBeGreaterThanOrEqual(2)
    await expect(links.first()).toBeVisible()
  })

  test("70th solved paper has page-specific social metadata, LearningResource JSON-LD, internal links and working self-test analytics", async ({
    page,
  }) => {
    await installGtagCapture(page)
    await page.goto(SOLVED_70, { waitUntil: "networkidle" })

    await expect(page).toHaveTitle(/70th BPSC Prelims Solved Question Paper/)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "70th BPSC Prelims Solved Question Paper (Interactive + PDF)"
    )
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      /\/pyqs\/70th-bpsc-prelims-solved$/
    )
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /aspirantbook-og\.jpg/)
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image")
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/pyqs\/70th-bpsc-prelims-solved$/
    )

    const ldTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
      nodes.flatMap((node) => {
        try {
          const data = JSON.parse(node.textContent || "{}")
          return Array.isArray(data) ? data.map((item) => item["@type"]) : [data["@type"]]
        } catch {
          return []
        }
      })
    )
    expect(ldTypes).toContain("BreadcrumbList")
    expect(ldTypes).toContain("LearningResource")

    for (const href of [
      "/bpsc",
      SOLVED_71,
      SET_70_1,
      "/question-answer/bpsc",
    ]) {
      await expect(page.locator(`a[href="${href}"]`).first()).toBeAttached()
    }

    // SSR question content is crawlable and the first card is interactive.
    const firstCard = page.locator('[data-testid="solved-q-1"]')
    await expect(firstCard).toBeAttached()
    expect((await firstCard.locator("h3").textContent())?.trim().length).toBeGreaterThan(4)
    await firstCard.scrollIntoViewIfNeeded()
    await firstCard.locator('[role="group"] button').first().click()
    await expect(firstCard).toContainText(/Correct!|Incorrect — Correct answer/)

    await expect
      .poll(() =>
        hasTrackedEvent(page, "pyq_study_action", {
          action: "select_option",
          paper: "70th",
          surface: "solved_paper",
          feature: "pyqs",
        })
      )
      .toBe(true)
  })

  test("71st solved paper exposes its own metadata and sibling cross-link", async ({ page }) => {
    await page.goto(SOLVED_71, { waitUntil: "domcontentloaded" })
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "71st BPSC Prelims Solved Question Paper (150 Questions, Interactive + PDF)"
    )
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      /\/pyqs\/71st-bpsc-prelims-solved$/
    )
    await expect(page.locator(`a[href="${SOLVED_70}"]`).first()).toBeAttached()
    await expect(page.locator('a[href="/bpsc"]').first()).toBeAttached()
  })

  test("BPSC practice set has full metadata, /bpsc link, and fires completion + study analytics", async ({
    page,
  }) => {
    await installGtagCapture(page)
    await page.goto(SET_70_1, { waitUntil: "networkidle" })

    await expect(page).toHaveTitle(/70th BPSC Prelims Q1–Q10 \(Set 1\)/)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /70th BPSC Prelims Q1–Q10 \(Set 1\)/
    )
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image")
    await expect(page.locator('a[href="/bpsc"]').first()).toBeAttached()

    const cards = page.locator('[data-testid^="solved-q-"]')
    expect(await cards.count()).toBe(10)

    // Answer all 10 questions to trigger the per-set completion event.
    for (let i = 0; i < 10; i++) {
      const card = cards.nth(i)
      await card.scrollIntoViewIfNeeded()
      await card.locator('[role="group"] button').first().click()
    }

    await expect
      .poll(() =>
        hasTrackedEvent(page, "pyq_study_action", {
          action: "set_completed",
          paper: "70th",
          surface: "practice_set",
          detail: "set_1",
          feature: "qna",
        })
      )
      .toBe(true)

    await expect
      .poll(() =>
        hasTrackedEvent(page, "pyq_study_action", {
          action: "select_option",
          paper: "70th",
          surface: "practice_set",
          feature: "qna",
        })
      )
      .toBe(true)
  })

  test("BPSC Q&A exam hub shows solved papers and 30-set links without horizontal overflow", async ({
    page,
  }) => {
    await page.goto(QA_BPSC, { waitUntil: "domcontentloaded" })
    const section = page.locator('[data-testid="qa-exam-bpsc-solved"]')
    await expect(section).toBeVisible()
    await expect(page.locator(`a[href="${SOLVED_70}"]`).first()).toBeAttached()
    await expect(page.locator(`a[href="${SOLVED_71}"]`).first()).toBeAttached()
    await expect(page.locator('a[href="/question-answer/71st-bpsc-prelims/set-1"]').first()).toBeAttached()
    await expect(page.locator('a[href="/question-answer/70th-bpsc-prelims/set-1"]').first()).toBeAttached()
    await expect(page.locator('a[href="/bpsc"]').first()).toBeAttached()

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    )
    expect(overflow).toBeLessThanOrEqual(2)
  })
})
