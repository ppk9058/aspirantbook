import dotenv from "dotenv";
dotenv.config({ path: ".env.test" });

import { test, expect } from "@playwright/test";
import { prisma } from "./test-series-e2e-helpers";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3045";
const IET_SLUG = `upsc-elimination-technique-e2e-${Date.now()}`;
const IET_BOOK_ID = `book-iet-e2e-${Date.now()}`;

test.describe("Books UX & Landing CTAs", () => {
  test.beforeAll(async () => {
    const bookPayload = {
      id: IET_BOOK_ID,
      slug: IET_SLUG,
      title: "UPSC Elimination Technique (IET) eBook",
      author: "Praveen Kumar",
      publisher: "AspirantBook",
      category: "UPSC",
      subject: "Prelims",
      edition: "2026",
      price: 199,
      originalPrice: 499,
      discountPercent: 60,
      coverImage: "/images/books/cbse-10-solved-papers.svg",
      thumbnails: [],
      description: "Old placeholder description",
      shortDescription: "Elimination Technique guide",
      features: ["50-page structured elimination guide", "PYQ examples included"],
      highlights: ["50-page structured elimination guide", "PYQ examples included"],
      whoCanBuy: "UPSC CSE Prelims aspirants aiming to improve elimination accuracy.",
      pages: 50,
      language: "English",
      format: "PDF",
      status: "published" as const,
      isBestseller: true,
    };
    await prisma.book.create({
      data: {
        id: IET_BOOK_ID,
        slug: IET_SLUG,
        title: bookPayload.title,
        status: "published",
        price: 199,
        data: bookPayload,
      },
    });
  });

  test.afterAll(async () => {
    await prisma.book.deleteMany({ where: { id: IET_BOOK_ID } }).catch(() => {});
  });

  for (const vp of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    test(`(a) landing Get Started CTAs go to redesigned /login UI (${vp.name} ${vp.width}x${vp.height})`, async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();

      await page.goto(`${BASE}/`, { waitUntil: "networkidle" });

      // Hero CTA "Get Started for Free"
      const heroCta = page.getByRole("link", { name: /Get Started for Free/i }).first();
      await expect(heroCta).toBeVisible();
      await expect(heroCta).toHaveAttribute("href", "/login");

      // Why section CTA "Get Started For Free"
      const whyCta = page.getByRole("link", { name: /Get Started For Free/i }).nth(1);
      await expect(whyCta).toHaveAttribute("href", "/login");

      if (vp.width < 1024) {
        await page.getByTestId("landing-mobile-menu-btn").click();
        const drawerCta = page.getByTestId("drawer-get-started");
        await expect(drawerCta).toBeVisible();
        await expect(drawerCta).toHaveAttribute("href", "/login");
        await page.keyboard.press("Escape");
      }

      await heroCta.click();
      await expect(page).toHaveURL(/\/login/, { timeout: 25_000 });
      await expect(page.getByText(/Continue with Google/i)).toBeVisible();
      await expect(page.getByRole("button", { name: /Get OTP/i })).toBeVisible();
      await expect(page.getByRole("button", { name: /Log in with Password/i })).toBeVisible();

      await ctx.close();
    });
  }

  test("(b) mobile bottom nav shows Books (no Courses) and navigates to /books with active state (390x844)", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();

    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    const nav = page.locator('[data-mobile-bottom-nav="true"]');
    await expect(nav).toBeVisible();
    await expect(nav.getByTestId("mobile-bottom-tab-courses")).toHaveCount(0);

    const booksTab = nav.getByTestId("mobile-bottom-tab-books");
    await expect(booksTab).toBeVisible();
    await expect(booksTab).toContainText("Books");
    await booksTab.click();

    await expect(page).toHaveURL(/\/books/, { timeout: 10_000 });
    await expect(page.getByTestId("mobile-bottom-tab-books")).toHaveAttribute(
      "aria-current",
      "page"
    );

    await ctx.close();
  });

  for (const vp of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    test(`(c) book product page: gallery swap, no zoom, 5 vertical sections, exact IET description, Buy handler (${vp.name} ${vp.width}x${vp.height})`, async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();

      await page.goto(`${BASE}/books/${IET_SLUG}`, { waitUntil: "networkidle" });

      // 1. No zoom / lightbox element
      await expect(page.locator('[class*="cursor-crosshair"]')).toHaveCount(0);
      await expect(page.getByText(/Hover to zoom/i)).toHaveCount(0);

      // 2. Gallery thumbnail click swaps main image
      const mainImg = page.getByTestId("book-main-image");
      await expect(mainImg).toBeVisible();
      const firstSrc = await mainImg.getAttribute("src");
      const thumb2 = page.getByTestId("book-thumb-1");
      await expect(thumb2).toBeVisible();
      await thumb2.click();
      const secondSrc = await mainImg.getAttribute("src");
      expect(secondSrc).not.toBe(firstSrc);

      // 3. Five sections stacked vertically in order
      const sectionIds = [
        "book-section-description",
        "book-section-specifications",
        "book-section-product-details",
        "book-section-who-can-buy",
        "book-section-highlights",
      ] as const;

      const ys: number[] = [];
      for (const id of sectionIds) {
        const el = page.getByTestId(id);
        await expect(el).toBeVisible();
        const box = await el.boundingBox();
        expect(box).not.toBeNull();
        ys.push(box!.y);
      }
      for (let i = 1; i < ys.length; i += 1) {
        expect(ys[i]).toBeGreaterThan(ys[i - 1]);
      }

      // 4. Exact IET description (first & last sentence including literal markers)
      const desc = page.getByTestId("book-section-description");
      await expect(desc).toContainText(
        "this group to help aspirants who are constantly failing in prelims by margin of 5-10 marks, despite putting much effort."
      );
      await expect(desc).toContainText(
        "has more chances to be incorrect than <relatively less number>…+..Only."
      );

      // 5. No horizontal scrollbar
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);

      // 6. Buy button triggers existing CartDrawer handler
      const buyBtn = page.getByRole("button", { name: /Buy Now/i }).first();
      await expect(buyBtn).toBeVisible();
      await buyBtn.click();
      await expect(page.getByTestId("cart-drawer-panel")).toBeVisible({
        timeout: 5_000,
      });

      await ctx.close();
    });
  }
});
