import { test, expect, type Page } from "@playwright/test"
import fs from "node:fs"
import { prisma, createActor, loginAs, newNonce } from "./test-series-e2e-helpers"

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3045"
const PRICED_SLUG_BASE = "bpsc-72nd-full-test-series"
const UNPRICED_SLUG_BASE = "e2e-ui-audit-unpriced-series"
let pricedSlug = PRICED_SLUG_BASE
let unpricedSlug = UNPRICED_SLUG_BASE
const SHOTS = "/tmp/ui-ux-evidence"

const VIEWPORTS = [
  { width: 1440, height: 900, name: "desktop" },
  { width: 360, height: 800, name: "mobile-360" },
  { width: 412, height: 915, name: "mobile-412" },
]

const MOBILE_VIEWPORTS = VIEWPORTS.filter((v) => v.width < 1024)

interface FixtureState {
  pricedId: string
  unpricedId: string
  nonPassEmail: string
  passEmail: string
  purchaserEmail: string
  userIds: string[]
}

let fixtures: FixtureState

function attachConsoleCollector(page: Page) {
  const errors: string[] = []
  page.on("console", (msg) => {
    const text = msg.text()
    // Cloudflare Web Analytics is injected by the edge proxy (not the app) and
    // is reported separately in the audit; ignore only that known beacon noise.
    if (/static\.cloudflareinsights\.com|cloudflareinsights\.com\/beacon/i.test(text)) return
    if (msg.type() === "error" || /hydrat|#418/i.test(text)) {
      errors.push(`[${msg.type()}] ${text.slice(0, 500)}`)
    }
  })
  page.on("pageerror", (err) => errors.push(`[pageerror] ${err.message.slice(0, 500)}`))
  return errors
}

async function assertNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    "document.documentElement.scrollWidth - window.innerWidth"
  )
  expect(overflow, "page must not scroll horizontally").toBeLessThanOrEqual(1)
}

function overlaps(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
) {
  const x = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x))
  const y = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))
  return x * y > 4
}

async function assertKeyElementsDoNotOverlap(page: Page) {
  const selectors = [
    '[data-testid="series-buy-btn"]',
    '[data-testid="series-enroll-btn"]',
    '[data-testid="series-explore-btn"]',
    'button:has-text("Take Test")',
  ]
  const boxes: Array<{
    name: string
    box: { x: number; y: number; width: number; height: number }
  }> = []
  for (const selector of selectors) {
    const loc = page.locator(selector).first()
    if ((await loc.count()) === 0) continue
    if (!(await loc.isVisible().catch(() => false))) continue
    const box = await loc.boundingBox()
    if (box) boxes.push({ name: selector, box })
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      expect(
        overlaps(boxes[i].box, boxes[j].box),
        `${boxes[i].name} overlaps ${boxes[j].name}`
      ).toBe(false)
    }
  }
}

async function assertMobileBarsDoNotOverlap(page: Page) {
  const nav = page.locator('[data-mobile-bottom-nav="true"]').first()
  const navVisible = await nav.isVisible().catch(() => false)
  if (!navVisible) return
  const navBox = await nav.boundingBox()
  expect(navBox, "mobile bottom nav must have a box").not.toBeNull()

  const sticky = page
    .locator('div.fixed:has-text("Free Test Available"), div.fixed:has-text("Free Tests Available")')
    .first()
  if ((await sticky.count()) > 0 && (await sticky.isVisible().catch(() => false))) {
    const stickyBox = await sticky.boundingBox()
    expect(stickyBox, "sticky bar must have a box").not.toBeNull()
    expect(overlaps(stickyBox!, navBox!), "sticky bar must not overlap bottom nav").toBe(false)
    expect(stickyBox!.y + stickyBox!.height).toBeLessThanOrEqual(navBox!.y + 1)
    expect(stickyBox!.y).toBeGreaterThanOrEqual(0)
  }
}

async function assertTestCardsMatchApprovedLayout(page: Page) {
  const cards = page.locator('[data-testid="series-test-card"]')
  await expect(cards).toHaveCount(3)
  const firstCard = cards.first()
  await expect(firstCard).toContainText("FULL-LENGTH MOCK TEST")
  await expect(firstCard).toContainText("Strict BPSC PYQ patterns")
  await expect(firstCard).toContainText(
    "Designed as probable BPSC questions can be asked in final exam"
  )
  await expect(firstCard).toContainText("100 Questions")
  await expect(firstCard).toContainText("100 Marks")
  await expect(firstCard).toContainText("120 Mins")
  await expect(firstCard).toContainText("English, Hindi")
  await expect(firstCard).toContainText("Solutions Included")
  await expect(firstCard).toContainText("All India Rankings")
  await expect(firstCard).toContainText("View Syllabus")
  await expect(firstCard).toContainText("Free")
  await expect(cards.nth(1)).toContainText("Pro")
  await expect(cards.nth(1)).toContainText("Buy to unlock")

  const count = await cards.count()
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i)
    const cardBox = await card.boundingBox()
    expect(cardBox, `test card ${i} box`).not.toBeNull()
    const syllabus = card.locator('button:has-text("View Syllabus")').first()
    const action = card
      .locator(
        '[data-testid="test-buy-unlock-btn"], [data-testid="test-pass-unlock-btn"], a:has-text("Start Test"), button:has-text("Start Test")'
      )
      .first()
    await expect(syllabus, `card ${i} View Syllabus`).toBeVisible()
    await expect(action, `card ${i} primary action`).toBeVisible()
    const syllabusBox = await syllabus.boundingBox()
    const actionBox = await action.boundingBox()
    expect(syllabusBox, `card ${i} syllabus box`).not.toBeNull()
    expect(actionBox, `card ${i} action box`).not.toBeNull()
    expect(syllabusBox!.x).toBeGreaterThanOrEqual(cardBox!.x - 1)
    expect(actionBox!.x + actionBox!.width).toBeLessThanOrEqual(cardBox!.x + cardBox!.width + 1)
    expect(actionBox!.x).toBeGreaterThanOrEqual(syllabusBox!.x + syllabusBox!.width - 1)
    expect(
      Math.abs(
        syllabusBox!.y + syllabusBox!.height / 2 - (actionBox!.y + actionBox!.height / 2)
      ),
      `card ${i} bottom row alignment`
    ).toBeLessThan(6)
  }
}

async function openSeries(page: Page, slug: string) {
  await page.goto(`${BASE_URL}/test-series/${slug}`, { waitUntil: "domcontentloaded" })
}

async function waitForPricedCta(page: Page) {
  await expect(page.locator('[data-testid="series-buy-btn"]')).toBeVisible({ timeout: 20_000 })
  await expect(page.locator('[data-testid="test-buy-unlock-btn"]')).toHaveCount(2, {
    timeout: 20_000,
  })
}

async function assertPricedGuestUi(page: Page, label: string) {
  const bodyText = await page.locator("body").innerText()
  expect(bodyText, "no Get Pass CTA on priced page").not.toContain("Get Pass")
  expect(bodyText, "no PASS card copy on priced page").not.toContain(
    "Unlock All Test Series of All Exams with Pass"
  )
  expect(bodyText, "no Pass legal copy on priced page").not.toContain("Getting the Pass means")

  await expect(page.locator('[data-testid="series-price-display"]')).toHaveCount(1)
  await expect(page.locator('[data-testid="series-price-display"]')).toContainText("₹99")
  await expect(page.locator('[data-testid="series-price-display"]')).toContainText("₹499")
  const discountPill = page.locator('[data-testid="series-price-display"]')
  await expect(discountPill).toContainText("Discount of 80% applied")
  await expect(page.locator('[data-testid="series-buy-btn"]')).toHaveCount(1)
  await expect(page.locator('[data-testid="series-buy-btn"]')).toContainText("Buy Now")
  await expect(page.locator('[data-testid="test-buy-unlock-btn"]')).toHaveCount(2)
  for (const btn of await page.locator('[data-testid="test-buy-unlock-btn"]').all()) {
    await expect(btn).toContainText("Buy to unlock")
  }
  expect(bodyText, "locked rows must not repeat the price").not.toContain("Buy ₹")
  expect(bodyText, "no dev jargon badge on hero").not.toMatch(/individually priced/i)
  expect(bodyText, "no business enrollment count exposed to students").not.toMatch(/\d+\s+enrolled/i)
  expect(bodyText, "hero omits checkout policy legal links (kept in checkout modal)").not.toContain("Purchasing means")
  expect(bodyText, "hero omits removed Start free test button").not.toContain("Start free test")
  expect(bodyText, "hero omits removed Share button").not.toContain("Share")
  await expect(page.locator('button:has-text("Share")')).toHaveCount(0)

  // Mobile sticky bar (which used to leak "Get Pass") is not rendered on priced pages.
  await expect(
    page.locator('div.fixed:has-text("Free Test Available"), div.fixed:has-text("Free Tests Available")')
  ).toHaveCount(0)

  await assertTestCardsMatchApprovedLayout(page)
  await assertKeyElementsDoNotOverlap(page)
  await assertMobileBarsDoNotOverlap(page)
  await assertNoHorizontalScroll(page)
  await page.screenshot({ path: `${SHOTS}/${label}.png`, fullPage: true })
}

test.describe("Multi-surface priced/unpriced UI checks", () => {
  test.beforeAll(async ({}, workerInfo) => {
    fs.mkdirSync(SHOTS, { recursive: true })
    // Unique fixtures per Playwright project so parallel workers never race.
    const suffix = workerInfo.project.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()
    pricedSlug = `${PRICED_SLUG_BASE}-${suffix}`
    unpricedSlug = `${UNPRICED_SLUG_BASE}-${suffix}`
    const nonce = newNonce()
    const owner = await createActor(nonce, "TEACHER", "ui-ux-owner")

    const existing = await prisma.examSeries.findMany({
      where: { slug: { in: [pricedSlug, unpricedSlug] } },
      select: { id: true },
    })
    if (existing.length > 0) {
      const ids = existing.map((e) => e.id)
      await prisma.examTest.deleteMany({ where: { seriesId: { in: ids } } })
      await prisma.examSeries.deleteMany({ where: { id: { in: ids } } })
    }

    const priced = await prisma.examSeries.create({
      data: {
        title: "BPSC 72nd Full Test Series",
        slug: pricedSlug,
        examName: "BPSC",
        category: "BPSC",
        description: "Full length prelims test series for BPSC 72nd.",
        isFree: false,
        isPro: true,
        price: 99,
        originalPrice: 499,
        isPublished: true,
        languages: "English, Hindi",
        highlights: ["Full length mocks", "Detailed solutions"],
        createdById: owner.id,
      },
    })
    const pricedTest = (
      title: string,
      accessMode: "FREE" | "PRO",
      order: number
    ) =>
      prisma.examTest.create({
        data: {
          seriesId: priced.id,
          title,
          testType: "FULL_MOCK",
          accessMode,
          durationMinutes: 120,
          totalQuestions: 100,
          totalMarks: 100,
          positiveMarks: 1,
          negativeMarks: 0.33,
          order,
          isPublished: true,
          createdById: owner.id,
        },
      })
    await pricedTest("BPSC 72nd Free Sample Test", "FREE", 1)
    await pricedTest("BPSC 72nd Full Mock 01", "PRO", 2)
    await pricedTest("BPSC 72nd Full Mock 02", "PRO", 3)

    const unpriced = await prisma.examSeries.create({
      data: {
        title: "UI Audit Unpriced Pro Series",
        slug: unpricedSlug,
        examName: "BPSC",
        category: "BPSC",
        description: "Pro series unlocked via Pass only.",
        isFree: false,
        isPro: true,
        price: null,
        originalPrice: null,
        isPublished: true,
        languages: "English, Hindi",
        highlights: ["Pass unlocked"],
        createdById: owner.id,
      },
    })
    await prisma.examTest.create({
      data: {
        seriesId: unpriced.id,
        title: "Unpriced Pro Mock 01",
        testType: "FULL_MOCK",
        accessMode: "PRO",
        durationMinutes: 120,
        totalQuestions: 100,
        totalMarks: 100,
        isPublished: true,
        createdById: owner.id,
      },
    })

    const nonPass = await createActor(nonce, "FREE", "ui-non-pass")
    const passHolder = await createActor(nonce, "FREE", "ui-pass-holder")
    const purchaser = await createActor(nonce, "FREE", "ui-purchaser")

    await prisma.subscription.create({
      data: {
        userId: passHolder.id,
        plan: "YEARLY",
        status: "ACTIVE",
        provider: "RAZORPAY",
        providerId: `sub_ui_ux_${nonce}`,
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    })
    await prisma.examSeriesEnrollment.create({
      data: {
        userId: purchaser.id,
        seriesId: priced.id,
        enrollType: "PURCHASED",
        status: "ACTIVE",
      },
    })

    fixtures = {
      pricedId: priced.id,
      unpricedId: unpriced.id,
      nonPassEmail: nonPass.email,
      passEmail: passHolder.email,
      purchaserEmail: purchaser.email,
      userIds: [owner.id, nonPass.id, passHolder.id, purchaser.id],
    }
  })

  test.afterAll(async () => {
    if (!fixtures) return
    await prisma.examSeriesEnrollment.deleteMany({
      where: { seriesId: { in: [fixtures.pricedId, fixtures.unpricedId] } },
    })
    await prisma.subscription.deleteMany({ where: { userId: { in: fixtures.userIds } } })
    await prisma.examTest.deleteMany({
      where: { seriesId: { in: [fixtures.pricedId, fixtures.unpricedId] } },
    })
    await prisma.examSeries.deleteMany({
      where: { id: { in: [fixtures.pricedId, fixtures.unpricedId] } },
    })
    await prisma.user.deleteMany({ where: { id: { in: fixtures.userIds } } })
    await prisma.$disconnect()
  })

  test("priced series (guest): no Pass UI, one price, one Buy CTA, no overlap/scroll/errors at 1440, 360, 412", async ({
    page,
  }) => {
    const errors = attachConsoleCollector(page)
    await page.context().clearCookies()
    for (const vp of VIEWPORTS) {
      errors.length = 0
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await openSeries(page, pricedSlug)
      await waitForPricedCta(page)
      await page.waitForLoadState("networkidle")
      await assertPricedGuestUi(page, `e2e-priced-guest-${vp.name}`)
      expect(errors, `console errors at ${vp.name}`).toEqual([])
    }
  })

  test("priced series (logged-in non-Pass): same guarantees at 360, 412, 1440", async ({
    page,
  }) => {
    const errors = attachConsoleCollector(page)
    await loginAs(page, fixtures.nonPassEmail)
    for (const vp of VIEWPORTS) {
      errors.length = 0
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await openSeries(page, pricedSlug)
      await waitForPricedCta(page)
      await page.waitForLoadState("networkidle")
      await assertPricedGuestUi(page, `e2e-priced-nonpass-${vp.name}`)
      expect(errors, `console errors at ${vp.name}`).toEqual([])
    }
  })

  test("priced series (Pass holder): Included in your Pass + Take Test, no Pass promo or Buy CTA", async ({
    page,
  }) => {
    const errors = attachConsoleCollector(page)
    await loginAs(page, fixtures.passEmail)
    for (const vp of [MOBILE_VIEWPORTS[0], VIEWPORTS[0]]) {
      errors.length = 0
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await openSeries(page, pricedSlug)
      await expect(page.getByText("Included in your Pass")).toBeVisible({ timeout: 20_000 })
      await expect(page.locator('[data-testid="series-buy-btn"]')).toHaveCount(0)
      await expect(page.locator('[data-testid="series-price-display"]')).toHaveCount(0)
      await expect(page.locator('[data-testid="test-buy-unlock-btn"]')).toHaveCount(0)
      await expect(page.locator('button:has-text("Take Test")')).toHaveCount(1)

      const bodyText = await page.locator("body").innerText()
      expect(bodyText).not.toContain("Get Pass")
      expect(bodyText).not.toContain("Getting the Pass means")
      expect(bodyText).not.toContain("Unlock All Test Series of All Exams with Pass")

      await assertMobileBarsDoNotOverlap(page)
      await assertNoHorizontalScroll(page)
      await page.screenshot({ path: `${SHOTS}/e2e-priced-pass-${vp.name}.png`, fullPage: true })
      expect(errors, `console errors at ${vp.name}`).toEqual([])
    }
  })

  test("priced series (purchaser): My Tests, no Buy CTA or Pass promo at 360", async ({ page }) => {
    const errors = attachConsoleCollector(page)
    await loginAs(page, fixtures.purchaserEmail)
    await page.setViewportSize({ width: 360, height: 800 })
    await openSeries(page, pricedSlug)
    await expect(page.locator('[data-testid="series-enrolled-btn"]')).toBeVisible({
      timeout: 20_000,
    })
    await expect(page.locator('[data-testid="series-buy-btn"]')).toHaveCount(0)
    await expect(page.locator('[data-testid="series-price-display"]')).toHaveCount(0)
    await expect(page.locator('[data-testid="test-buy-unlock-btn"]')).toHaveCount(0)
    const bodyText = await page.locator("body").innerText()
    expect(bodyText).not.toContain("Get Pass")
    expect(bodyText).not.toContain("Unlock All Test Series of All Exams with Pass")
    await assertMobileBarsDoNotOverlap(page)
    await assertNoHorizontalScroll(page)
    expect(errors).toEqual([])
  })

  test("unpriced series (guest): Pass UI unchanged; sticky bar sits above bottom nav at 360/412", async ({
    page,
  }) => {
    const errors = attachConsoleCollector(page)
    await page.context().clearCookies()
    for (const vp of VIEWPORTS) {
      errors.length = 0
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await openSeries(page, unpricedSlug)
      await expect(page.locator('[data-testid="series-enroll-btn"]').first()).toContainText(
        "Get Pass",
        { timeout: 20_000 }
      )
      await page.waitForLoadState("networkidle")

      const bodyText = await page.locator("body").innerText()
      expect(bodyText).toContain("Get Pass")
      expect(bodyText).toContain("Unlock All Test Series of All Exams with Pass")
      expect(bodyText).not.toContain("Getting the Pass means")
      expect(bodyText).not.toMatch(/\d+\s+enrolled/i)
      await expect(page.locator('[data-testid="series-buy-btn"]')).toHaveCount(0)
      await expect(page.locator('[data-testid="series-price-display"]')).toHaveCount(0)

      const sticky = page.locator('[data-testid="mobile-sticky-pass-bar"]').first()
      if (vp.width < 640) {
        await expect(sticky).toBeVisible()
        await expect(sticky).toContainText(/Free Tests? Available|Tests? Included/)
      } else {
        await expect(sticky).toBeHidden()
      }

      await assertKeyElementsDoNotOverlap(page)
      await assertMobileBarsDoNotOverlap(page)
      await assertNoHorizontalScroll(page)
      await page.screenshot({ path: `${SHOTS}/e2e-unpriced-guest-${vp.name}.png`, fullPage: true })
      expect(errors, `console errors at ${vp.name}`).toEqual([])
    }
  })
})
