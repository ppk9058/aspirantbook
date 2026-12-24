import { test, expect } from "@playwright/test";
import {
  beginArtifacts,
  cleanupNonce,
  createActor,
  loginThroughUi,
  newNonce,
  prisma,
  saveArtifacts,
  slugFor,
} from "./test-series-e2e-helpers";

/**
 * Per-series landing content:
 *  - Edit the colorful six-step journey band in the Test Series Studio
 *    (heading, steps add/remove/edit) and see it on /test-series/[slug].
 *  - Edit hero ribbon/badge/explore labels in the studio; discount pill is
 *    auto-computed from price/originalPrice.
 *  - Free test pills read "Free" (never "Free sample").
 */
test.describe("test series landing content (studio -> public page)", () => {
  test.beforeEach(async ({ context }) => beginArtifacts(context));
  test.afterEach(async ({ page, context }, testInfo) => saveArtifacts(page, context, testInfo));

  test("admin edits journey steps and hero labels; learners see them on the series page", async ({ page }) => {
    test.setTimeout(120_000);
    await prisma.$connect();
    const nonce = newNonce();
    const admin = await createActor(nonce, "ADMIN", "admin");
    const slug = slugFor(nonce);

    const series = await prisma.examSeries.create({
      data: {
        title: `${nonce} Landing Series`,
        slug,
        examName: `${nonce} BPSC`,
        category: "BPSC",
        isPublished: true,
        isFree: false,
        isPro: true,
        price: 1899,
        originalPrice: 5299,
        highlights: [`${nonce} Highlight one`, `${nonce} Highlight two`],
        createdById: admin.id,
      },
    });

    const freeTestTitle = `${nonce} Free Test`;
    await prisma.examTest.create({
      data: {
        seriesId: series.id,
        title: freeTestTitle,
        testType: "FULL_MOCK",
        accessMode: "FREE",
        durationMinutes: 30,
        totalQuestions: 1,
        totalMarks: 1,
        isPublished: true,
        createdById: admin.id,
      },
    });

    try {
      await loginThroughUi(page, admin.email);

      await page.goto(`/admin/test-series/package/${slug}`, { waitUntil: "domcontentloaded" });
      const studio = page.locator('[data-testid="series-display-studio"]');
      await expect(studio).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('[data-testid="journey-step-editor"]')).toHaveCount(6);

      // Edit heading
      await page.locator("#journey-heading").fill(`${nonce} One Test Six Steps`);
      await page.locator("#journey-heading-highlight").fill(`${nonce} Smarter Prep`);

      // Remove the first step, then add a custom step
      await page.locator('[data-testid="remove-journey-step-btn"]').first().click();
      await expect(page.locator('[data-testid="journey-step-editor"]')).toHaveCount(5);
      await page.locator('[data-testid="add-journey-step-btn"]').click();
      await expect(page.locator('[data-testid="journey-step-editor"]')).toHaveCount(6);

      const editors = page.locator('[data-testid="journey-step-editor"]');
      const newStep = editors.last();
      await newStep.locator('input[type="text"]').first().fill(`${nonce} Custom Step`);
      await newStep.locator("textarea").fill("Custom step description from admin studio");
      await newStep.locator("select").first().selectOption("target");
      await newStep.locator("select").nth(1).selectOption("emerald");

      // Hero labels (discount pill stays auto-computed from 1899 / 5299 => 64%)
      await page.locator("#hero-ribbon-text").fill("LIVE");
      await page.locator("#hero-badge-text").fill("TRENDING");
      await page.locator("#hero-explore-label").fill("VIEW TESTS");

      const saveResponse = page.waitForResponse(
        (res) =>
          res.url().includes(`/api/exam/series/packages/${slug}/display-config`) &&
          res.request().method() === "PUT"
      );
      await page.locator('[data-testid="save-series-display-btn"]').click();
      expect((await saveResponse).status()).toBe(200);
      await expect(page.locator('[data-testid="series-display-save-success"]')).toBeVisible();

      // Persisted per series in PlatformSetting
      const stored = await prisma.platformSetting.findUnique({
        where: { key: `test-series-display:${series.id}` },
      });
      expect(stored).not.toBeNull();

      // Public page as a learner/guest (admin session has Pass override)
      await page.context().clearCookies();
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/test-series/${slug}`, { waitUntil: "domcontentloaded" });

      const strip = page.locator('[data-testid="series-journey-strip"]');
      await expect(strip).toBeVisible({ timeout: 20_000 });
      await expect(strip).toContainText(`${nonce} One Test Six Steps`);
      await expect(strip).toContainText(`${nonce} Smarter Prep`);
      await expect(strip).toContainText(`${nonce} Custom Step`);
      await expect(strip).toContainText("Custom step description from admin studio");
      await expect(page.locator('[data-testid="series-journey-step"]')).toHaveCount(6);
      // The removed default "Attempt" step is gone
      await expect(strip).not.toContainText("Take the test online or offline.");

      // Hero ribbon/badge/discount/explore
      await expect(page.locator('[data-testid="series-ribbon"]')).toHaveText("LIVE");
      await expect(page.locator('[data-testid="series-badge"]')).toHaveText("TRENDING");
      await expect(page.locator('[data-testid="series-price-display"]')).toContainText("₹1,899");
      await expect(page.locator('[data-testid="series-price-display"]')).toContainText("₹5,299");
      await expect(page.locator('[data-testid="series-discount-pill"]')).toContainText(
        "Discount of 64% applied"
      );
      await expect(page.locator('[data-testid="series-explore-btn"]')).toHaveText("VIEW TESTS");
      await expect(page.locator('[data-testid="series-buy-btn"]')).toContainText("Buy Now");

      // Free test pill is "Free", never "Free sample"
      await expect(page.getByText(freeTestTitle).first()).toBeVisible();
      const bodyText = await page.locator("body").innerText();
      expect(bodyText).not.toContain("Free sample");

      // No horizontal page scroll at 390px
      const overflowMobile = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflowMobile).toBeLessThanOrEqual(1);

      // Desktop layout still renders the strip
      await page.setViewportSize({ width: 1440, height: 900 });
      await expect(strip).toBeVisible();
      const overflowDesktop = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflowDesktop).toBeLessThanOrEqual(1);
    } finally {
      await prisma.platformSetting
        .deleteMany({ where: { key: `test-series-display:${series.id}` } })
        .catch(() => undefined);
      await cleanupNonce(nonce);
    }
  });
});
