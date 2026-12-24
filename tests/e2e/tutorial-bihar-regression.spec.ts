import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const DB_URL =
  process.env.TEST_DATABASE_URL ||
  "postgresql://postgres:testpassword123@127.0.0.1:54329/trillionskill_test";

const prisma = new PrismaClient({ datasources: { db: { url: DB_URL } } });
const BASE = process.env.BASE_URL || "http://127.0.0.1:3045";
const nonce = Date.now();

const slug = `bihar-revolt-regression-${nonce}`;
const legacySlug = `legacy-reading-tutorial-${nonce}`;
const lessonTitle = "Revolt to Republic Interactive";
const derivedLessonSlug = `${lessonTitle.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-")}-LESSON_ID_SUFFIX`;

let courseId = "";
let lessonId = "";
let legacyCourseId = "";

test.describe("Imported HTML tutorial regressions", () => {
  test.beforeAll(async () => {
    const course = await prisma.course.create({
      data: {
        title: `Bihar: Revolt to Republic ${nonce}`,
        slug,
        description: "Imported HTML tutorial fixture for BPSC goal visibility.",
        technology: "",
        difficulty: "BEGINNER",
        status: "PUBLISHED",
        isPublished: true,
        metadataJson: JSON.stringify({
          format: "tutorial",
          meta: { subject: "Web Development", title: "Bihar: Revolt to Republic" },
        }),
        chapters: {
          create: [
            {
              title: "Bihar: Revolt to Republic",
              order: 1,
              lessons: {
                create: [
                  {
                    title: lessonTitle,
                    order: 1,
                    type: "READING",
                    content: JSON.stringify([
                      {
                        t: "html",
                        bid: "b1",
                        x: `<!doctype html><html><head><style>body{margin:0;padding:16px;font-family:sans-serif}main{max-width:960px;margin:auto}</style></head><body><main><h1>Bihar Interactive Fixture</h1><p id="out">ready</p></main><script>document.getElementById('out').textContent='interactive-ok';</script></body></html>`,
                      },
                    ]),
                  },
                ],
              },
            },
          ],
        },
      },
      include: { chapters: { include: { lessons: true } } },
    });
    courseId = course.id;
    lessonId = course.chapters[0].lessons[0].id;

    const legacyCourse = await prisma.course.create({
      data: {
        title: `Legacy Reading Tutorial ${nonce}`,
        slug: legacySlug,
        description: "Legacy reading-only row without tutorial metadata.",
        technology: "bpsc",
        difficulty: "BEGINNER",
        status: "PUBLISHED",
        isPublished: true,
        chapters: {
          create: [
            {
              title: "Legacy Chapter",
              order: 1,
              lessons: {
                create: [
                  {
                    title: "Legacy Reading Lesson",
                    order: 1,
                    type: "READING",
                    content: "Plain reading lesson from legacy format.",
                  },
                ],
              },
            },
          ],
        },
      },
    });
    legacyCourseId = legacyCourse.id;
  });

  test.afterAll(async () => {
    await prisma.course.deleteMany({ where: { id: { in: [courseId, legacyCourseId].filter(Boolean) } } });
    await prisma.$disconnect();
  });

  test("blank-technology imported tutorial is visible on /tutorials for a BPSC student", async ({ page }) => {
    await page.context().addCookies([
      { name: "trillion_selected_goal", value: "bpsc", url: BASE },
    ]);
    await page.goto(`${BASE}/tutorials`, { waitUntil: "domcontentloaded" });

    await expect(page.getByText(`Bihar: Revolt to Republic ${nonce}`).first()).toBeVisible();
    await expect(page.locator("text=No tutorials for BPSC yet")).toHaveCount(0);
  });

  test("/courses excludes text tutorials and /courses/[slug] redirects to /tutorials preserving query", async ({ request, page }) => {
    const html = await (await request.get(`${BASE}/courses`)).text();
    expect(html).not.toContain(slug);
    expect(html).not.toContain(legacySlug);

    // Hydrated client list must not leak it either.
    await page.goto(`${BASE}/courses`, { waitUntil: "networkidle" });
    await expect(page.locator(`a[href="/courses/${slug}"]`)).toHaveCount(0);
    await expect(page.locator(`a[href="/courses/${legacySlug}"]`)).toHaveCount(0);

    const redirect = await request.get(`${BASE}/courses/${slug}?tab=code&ref=test`, {
      maxRedirects: 0,
    });
    expect(redirect.status()).toBe(308);
    expect(redirect.headers()["location"]).toBe(`/tutorials/${slug}?tab=code&ref=test`);

    const legacyRedirect = await request.get(`${BASE}/courses/${legacySlug}`, {
      maxRedirects: 0,
    });
    expect(legacyRedirect.status()).toBe(308);
    expect(legacyRedirect.headers()["location"]).toBe(`/tutorials/${legacySlug}`);
  });

  test("derived lesson slug resolves and renders sandboxed HTML without page overflow", async ({ page }) => {
    const suffix = lessonId.slice(-6).toLowerCase();
    const derived = derivedLessonSlug.replace("LESSON_ID_SUFFIX", suffix);

    await page.setViewportSize({ width: 390, height: 844 });
    const res = await page.goto(`${BASE}/tutorials/${slug}/${derived}`, {
      waitUntil: "networkidle",
    });
    expect(res?.status()).toBe(200);

    const iframe = page.locator("iframe").first();
    await expect(iframe).toBeVisible();
    const iframeBox = await iframe.boundingBox();
    expect(iframeBox).not.toBeNull();
    expect(iframeBox!.width).toBeGreaterThanOrEqual(340);
    const sandbox = await iframe.getAttribute("sandbox");
    expect(sandbox).toContain("allow-scripts");
    expect(sandbox).toContain("allow-popups");
    expect(sandbox).not.toContain("allow-same-origin");

    const frame = page.frameLocator("iframe").first();
    await expect(frame.locator("h1")).toContainText("Bihar Interactive Fixture");
    await expect(frame.locator("#out")).toContainText("interactive-ok");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
    );
    expect(overflow).toBe(true);

    // Curriculum link on /tutorials points to the lesson route, not /courses.
    await page.goto(`${BASE}/tutorials`, { waitUntil: "networkidle" });
    const card = page.locator("div.overflow-hidden", {
      hasText: `Bihar: Revolt to Republic ${nonce}`,
    }).first();
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: "Curriculum" }).click();
    const lessonLink = card.locator(`a[href="/tutorials/${slug}/${derived}"]`).first();
    await expect(lessonLink).toBeVisible();
  });
});
