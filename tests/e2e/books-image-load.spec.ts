import dotenv from "dotenv";
dotenv.config({ path: ".env.test" });

import { test, expect } from "@playwright/test";
import { prisma } from "./test-series-e2e-helpers";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3045";
const IET_SLUG = "upsc-elimination-technique";
const IET_TEST_ID = "book-iet-image-load-e2e";

test.describe("Books gallery image load & /healthz", () => {
  let createdBook = false;

  test.beforeAll(async () => {
    const existing = await prisma.book.findUnique({ where: { slug: IET_SLUG } });
    if (!existing) {
      const bookPayload = {
        id: IET_TEST_ID,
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
        description: "Elimination Technique guide",
        shortDescription: "Elimination Technique guide",
        features: ["50-page structured elimination guide"],
        highlights: ["50-page structured elimination guide"],
        whoCanBuy: "UPSC CSE Prelims aspirants",
        pages: 50,
        language: "English",
        format: "PDF",
        status: "published" as const,
        isBestseller: true,
      };
      await prisma.book.create({
        data: {
          id: IET_TEST_ID,
          slug: IET_SLUG,
          title: bookPayload.title,
          status: "published",
          price: 199,
          data: bookPayload,
        },
      });
      createdBook = true;
    }
  });

  test.afterAll(async () => {
    if (createdBook) {
      await prisma.book.deleteMany({ where: { id: IET_TEST_ID } }).catch(() => {});
    }
  });

  test("/healthz returns 200 ok", async ({ request }) => {
    const res = await request.get(`${BASE}/healthz`);
    expect(res.status()).toBe(200);
    expect(await res.text()).toBe("ok");
  });

  for (const vp of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    test(`gallery loads without /_next/image and survives thumbnail clicks & onError (${vp.name} ${vp.width}x${vp.height})`, async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();

      const nextImageGalleryRequests: string[] = [];
      page.on("request", (req) => {
        const url = req.url();
        if (url.includes("/_next/image") && url.includes("upsc-elimination-technique")) {
          nextImageGalleryRequests.push(url);
        }
      });

      await page.goto(`${BASE}/books/${IET_SLUG}`, { waitUntil: "networkidle" });

      const mainImg = page.getByTestId("book-main-image");
      await expect(mainImg).toBeVisible();

      const checkMainLoaded = async () => {
        await expect
          .poll(
            async () =>
              mainImg.evaluate((el: HTMLImageElement) => ({
                complete: el.complete,
                naturalWidth: el.naturalWidth,
              })),
            { timeout: 10_000 }
          )
          .toMatchObject({ complete: true });

        const dims = await mainImg.evaluate((el: HTMLImageElement) => ({
          naturalWidth: el.naturalWidth,
          rect: el.getBoundingClientRect(),
        }));
        expect(dims.naturalWidth).toBeGreaterThan(0);
        expect(dims.rect.width).toBeGreaterThan(100);
        expect(dims.rect.height).toBeGreaterThan(100);
      };

      await checkMainLoaded();

      const thumbs = page.locator('[data-testid^="book-thumb-"]');
      const thumbCount = await thumbs.count();
      expect(thumbCount).toBeGreaterThanOrEqual(5);

      for (let i = 0; i < thumbCount; i += 1) {
        await page.getByTestId(`book-thumb-${i}`).click();
        await checkMainLoaded();
      }

      expect(nextImageGalleryRequests).toEqual([]);

      // Case 1: Block ONLY the main file of one sample image (02-sample), NOT its thumbnail
      const case1Page = await ctx.newPage();
      let blockedCase1Count = 0;
      await case1Page.route("**/books/upsc-elimination-technique/02-sample.13b3b39e.webp", (route) => {
        blockedCase1Count += 1;
        return route.abort();
      });
      await case1Page.goto(`${BASE}/books/${IET_SLUG}`, { waitUntil: "networkidle" });

      const targetThumb = case1Page
        .locator('[data-testid^="book-thumb-"]')
        .filter({ has: case1Page.locator('img[src*="02-sample-thumb.afa0f9c7.webp"]') });
      await expect(targetThumb).toHaveCount(1);
      const targetThumbImg = targetThumb.locator("img");
      await expect
        .poll(
          async () =>
            targetThumbImg.evaluate((el: HTMLImageElement) => ({
              complete: el.complete,
              naturalWidth: el.naturalWidth,
            })),
          { timeout: 10_000 }
        )
        .toMatchObject({ complete: true });
      expect(
        await targetThumbImg.evaluate((el: HTMLImageElement) => el.naturalWidth)
      ).toBeGreaterThan(0);

      await targetThumb.click();
      await expect.poll(() => blockedCase1Count, { timeout: 10_000 }).toBeGreaterThanOrEqual(1);

      const case1Main = case1Page.getByTestId("book-main-image");
      const case1Fallback = case1Page.getByTestId("book-main-image-fallback");
      await expect
        .poll(
          async () => {
            if (await case1Fallback.isVisible().catch(() => false)) {
              const rect = await case1Fallback.boundingBox();
              return rect && rect.height > 100 ? "fallback" : "pending";
            }
            const info = await case1Main
              .evaluate((el: HTMLImageElement) => ({
                complete: el.complete,
                naturalWidth: el.naturalWidth,
                src: el.getAttribute("src") || el.currentSrc || "",
                height: el.getBoundingClientRect().height,
              }))
              .catch(() => null);
            if (
              info &&
              info.complete &&
              info.naturalWidth > 0 &&
              !info.src.includes("02-sample.13b3b39e.webp") &&
              info.height > 100
            ) {
              return "recovered";
            }
            return "pending";
          },
          { timeout: 10_000 }
        )
        .toMatch(/^(recovered|fallback)$/);
      await case1Page.close();

      // Case 2: Block ALL main files (without blocking -thumb.*.webp), assert fallback is visible & height > 100
      const case2Page = await ctx.newPage();
      let blockedCase2Count = 0;
      await case2Page.route(
        (url) => {
          const href = url.href;
          if (href.includes("-thumb.")) return false;
          return (
            /\/books\/upsc-elimination-technique\/[^/]+-sample\.[^/]+\.webp(\?|$)/.test(
              url.pathname
            ) ||
            url.pathname.startsWith("/images/books/") ||
            (url.pathname.startsWith("/_next/image") && href.includes("books"))
          );
        },
        (route) => {
          blockedCase2Count += 1;
          return route.abort();
        }
      );
      await case2Page.goto(`${BASE}/books/${IET_SLUG}`, { waitUntil: "networkidle" });

      const case2Fallback = case2Page.getByTestId("book-main-image-fallback");
      await expect(case2Fallback).toBeVisible({ timeout: 10_000 });
      expect(blockedCase2Count).toBeGreaterThanOrEqual(1);
      await expect(case2Page.getByTestId("book-main-image")).toHaveCount(0);
      const case2Box = await case2Fallback.boundingBox();
      expect(case2Box).not.toBeNull();
      expect(case2Box!.height).toBeGreaterThan(100);
      await case2Page.close();

      await ctx.close();
    });
  }
});
