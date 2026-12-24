import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const DB_URL =
  process.env.TEST_DATABASE_URL ||
  "postgresql://postgres:testpassword123@127.0.0.1:54329/trillionskill_test";

const prisma = new PrismaClient({ datasources: { db: { url: DB_URL } } });
const BASE = process.env.BASE_URL || "http://127.0.0.1:3045";
const nonce = Date.now();
const singleSlug = `tutorial-exp-single-${nonce}`;
const legacySlug = `tutorial-exp-legacy-${nonce}`;
const fullscreenSlug = `tutorial-exp-fullscreen-${nonce}`;
let idsToDelete: string[] = [];

test.describe("Tutorial experience redesign", () => {
  test.beforeAll(async () => {
    const single = await prisma.course.create({
      data: {
        title: `Mauryan Test Notes ${nonce}`,
        slug: singleSlug,
        description:
          "Chandragupta, Bindusara and Ashoka from 321 to 232 BC. Explore the timeline and edicts interactively. Drag the slider or press Play.",
        technology: "History",
        difficulty: "INTERMEDIATE",
        status: "PUBLISHED",
        isPublished: true,
        metadataJson: JSON.stringify({ format: "tutorial" }),
        chapters: {
          create: [
            {
              title: "Phase 1: Foundations",
              order: 1,
              lessons: {
                create: [
                  {
                    title: "Mauryan Interactive",
                    order: 1,
                    type: "READING",
                    content: JSON.stringify([
                      {
                        t: "html",
                        bid: "m1",
                        x: `<!doctype html><html><head><style>
                          body{margin:0;padding:16px;font-family:sans-serif}
                          .tall{height:2400px;background:#f8fafc}
                          [data-theme="dark"] .tall{background:#0f172a;color:#f8fafc}
                        </style></head><body>
                        <div class="tall"><h1>The Mauryan Empire</h1><h2 id="sec-kalinga">Kalinga War</h2><h2 id="sec-saptanga">Saptanga Theory</h2></div>
                        <script>
                          window.addEventListener("message", function(e) {
                            if (e.data && e.data.type === "ab-theme") {
                              document.documentElement.setAttribute("data-theme", e.data.theme);
                            }
                          });
                          window.addEventListener("load", function() {
                            window.parent.postMessage({ source: "aspirantbook-notes", type: "ready" }, "*");
                            window.parent.postMessage({ source: "aspirantbook-notes", type: "height", height: 2450 }, "*");
                            window.parent.postMessage({ source: "aspirantbook-notes", type: "sections", items: [
                              { id: "sec-kalinga", label: "Kalinga", top: 40 },
                              { id: "sec-saptanga", label: "Saptanga", top: 1200 }
                            ]}, "*");
                          });
                        </script></body></html>`,
                      },
                    ]),
                  },
                ],
              },
            },
          ],
        },
      },
    });
    idsToDelete.push(single.id);

    const legacy = await prisma.course.create({
      data: {
        title: `Legacy Resize Tutorial ${nonce}`,
        slug: legacySlug,
        description: "Legacy module using ROSERA_IFRAME_RESIZE only.",
        technology: "History",
        difficulty: "BEGINNER",
        status: "PUBLISHED",
        isPublished: true,
        metadataJson: JSON.stringify({ format: "tutorial" }),
        chapters: {
          create: [
            {
              title: "Legacy",
              order: 1,
              lessons: {
                create: [
                  {
                    title: "Legacy Module",
                    order: 1,
                    type: "READING",
                    content: JSON.stringify([
                      {
                        t: "html",
                        bid: "l1",
                        x: `<!doctype html><html><body style="margin:0"><div style="height:1800px">Legacy</div><script>
                          window.addEventListener("load", function() {
                            window.parent.postMessage({ type: "ROSERA_IFRAME_RESIZE", height: 1850 }, "*");
                          });
                        </script></body></html>`,
                      },
                    ]),
                  },
                ],
              },
            },
          ],
        },
      },
    });
    idsToDelete.push(legacy.id);

    const full = await prisma.course.create({
      data: {
        title: `Fullscreen 100vh Tutorial ${nonce}`,
        slug: fullscreenSlug,
        description: "Module using 100vh stays in fixed mode without resize loop.",
        technology: "History",
        difficulty: "BEGINNER",
        status: "PUBLISHED",
        isPublished: true,
        metadataJson: JSON.stringify({ format: "tutorial" }),
        chapters: {
          create: [
            {
              title: "Fullscreen",
              order: 1,
              lessons: {
                create: [
                  {
                    title: "Fullscreen App",
                    order: 1,
                    type: "READING",
                    content: JSON.stringify([
                      {
                        t: "html",
                        bid: "f1",
                        x: `<!doctype html><html><body style="margin:0;min-height:100vh"><div>App</div></body></html>`,
                      },
                    ]),
                  },
                ],
              },
            },
          ],
        },
      },
    });
    idsToDelete.push(full.id);
  });

  test.afterAll(async () => {
    await prisma.course.deleteMany({ where: { id: { in: idsToDelete } } });
    await prisma.$disconnect();
  });

  test("single-chapter tutorial: no sidebar/Index, honest 0% progress, sandbox, theme sync, auto-height", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${BASE}/tutorials/${singleSlug}`, { waitUntil: "networkidle" });

    // No Index button or chapter sidebar on single-chapter tutorial
    await expect(page.getByRole("button", { name: "Index" })).toHaveCount(0);

    // Honest 0% on first visit
    await expect(page.getByTestId("tutorial-progress")).toContainText("0%");

    // Sandboxed iframe without allow-same-origin
    const iframe = page.locator("iframe[data-rosera-iframe], [data-rosera-html-block] iframe").first();
    await expect(iframe).toBeVisible();
    const sandbox = await iframe.getAttribute("sandbox");
    expect(sandbox).toContain("allow-scripts");
    expect(sandbox).not.toContain("allow-same-origin");

    // Iframe starts under 230px from page top on desktop
    const box = await iframe.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeLessThan(230);

    // Height auto-expands beyond old 550px default
    await expect.poll(async () => (await iframe.boundingBox())?.height ?? 0).toBeGreaterThan(2300);

    // Theme toggle propagates ab-theme to iframe
    await page.getByTestId("tutorial-theme-toggle").click();
    await expect
      .poll(async () => {
        const frame = page.frames().find((f) => f !== page.mainFrame());
        return frame ? frame.evaluate(() => document.documentElement.getAttribute("data-theme")) : null;
      })
      .toBe("dark");

    // Visible "What's inside" headings extracted server-side
    await expect(page.getByText("What's inside")).toBeVisible();
    await expect(page.getByText("Kalinga War").first()).toBeVisible();
  });

  test("legacy ROSERA_IFRAME_RESIZE still resizes", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${BASE}/tutorials/${legacySlug}`, { waitUntil: "networkidle" });
    const iframe = page.locator("[data-rosera-html-block] iframe").first();
    await expect.poll(async () => (await iframe.boundingBox())?.height ?? 0).toBeGreaterThan(1700);
  });

  test("100vh module stays in fixed mode without resize loop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${BASE}/tutorials/${fullscreenSlug}`, { waitUntil: "networkidle" });
    const iframe = page.locator("[data-rosera-html-block] iframe").first();
    const h1 = (await iframe.boundingBox())?.height ?? 0;
    await page.waitForTimeout(1500);
    const h2 = (await iframe.boundingBox())?.height ?? 0;
    expect(Math.abs(h2 - h1)).toBeLessThan(5);
  });
});
