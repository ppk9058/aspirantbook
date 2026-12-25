import { test, expect } from "@playwright/test"
import path from "node:path"
import fs from "node:fs"
import os from "node:os"
import { prisma, createActor, loginAs, newNonce, cleanupNonce } from "./test-series-e2e-helpers"

/**
 * Regression: importing a standalone HTML tutorial larger than Next.js's
 * default 1 MB Server Action body limit, with embedded base64 media, external
 * fonts, source attribution, interactive JS, and lazy-loaded images.
 *
 * Mirrors the real ~1.5 MB Bihar Geography Lab module.
 */
const nonce = newNonce()
const title = `Bihar Geography Lab Fixture ${nonce}`
const BASE = process.env.BASE_URL || "http://127.0.0.1:3045"
const ONE_PIXEL_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII="

function buildLargeHtml(): string {
  // ~1.25 MB payload, mirroring the real tutorial's inline media payload.
  const embeddedPayload = "A".repeat(1_250_000)
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=Hind:wght@400;500;600&display=swap" rel="stylesheet">
<style>
body{margin:0;padding:16px;font-family:system-ui,sans-serif}
main{max-width:1080px;margin:0 auto}
.spacer{height:1200px}
.lazy-map{display:block;width:80px;height:40px}
</style></head>
<body><main>
<h1>Bihar Geography Lab Fixture</h1>
<p class="lead">Bihar geography interactive lab: 9 divisions, 38 districts, 94,163 sq km. For BPSC Prelims.</p>
<p id="out">ready</p>
<p>Source: Department of Tourism, Government of Bihar (MAPPLS).</p>
<section data-ab-section data-ab-label="Map" id="s-map">
<h2>Map</h2>
<p>Known fixture value: 94,163 sq km</p>
<img id="lazy-map" class="lazy-map" loading="lazy" alt="Embedded Bihar map" src="${ONE_PIXEL_PNG}">
</section>
<section data-ab-section data-ab-label="Quiz" id="s-quiz">
<h2>Quiz</h2>
<p id="quiz">loading</p>
</section>
<div hidden data-embedded-asset="${embeddedPayload}"></div>
</main>
<script>
document.getElementById('out').textContent='interactive-ok';
document.getElementById('quiz').textContent='Bihar quiz ready';
</script>
</body></html>`
}

test.describe("Large standalone HTML tutorial import", () => {
  let htmlPath = ""
  let adminEmail = ""

  test.beforeAll(async () => {
    const actor = await createActor(nonce, "ADMIN", "large-html")
    adminEmail = actor.email
    htmlPath = path.join(os.tmpdir(), `large-html-${nonce}.html`)
    fs.writeFileSync(htmlPath, buildLargeHtml(), "utf8")
  })

  test.afterAll(async () => {
    await prisma.course.deleteMany({ where: { title } })
    await cleanupNonce(nonce)
    if (htmlPath && fs.existsSync(htmlPath)) fs.unlinkSync(htmlPath)
    await prisma.$disconnect()
  })

  test("import modal accepts >1MB HTML, publishes BPSC tutorial, and renders embedded media/JS", async ({ page }) => {
    await loginAs(page, adminEmail)

    const tutorialListRes = await page.request.get(`${BASE}/api/admin/tutorials`)
    expect(tutorialListRes.status(), await tutorialListRes.text()).toBe(200)
    const tutorialListBody = await tutorialListRes.json()
    expect(Array.isArray(tutorialListBody.tutorials)).toBe(true)

    await page.goto(`${BASE}/admin/tutorials`, { waitUntil: "networkidle" })

    // Importing a tutorial must be 100% HTTP API driven. Any Server Action call
    // here breaks with "Server Action ... was not found on the server" when the
    // page has a stale client bundle across deployments.
    const serverActionRequests: string[] = []
    page.on("request", (request) => {
      if (request.method() === "POST" && request.headers()["next-action"]) {
        serverActionRequests.push(request.url())
      }
    })

    await page.getByRole("button", { name: /Import from AI/i }).first().click()
    await page.getByRole("button", { name: /Upload File/i }).click()

    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles(htmlPath)

    await expect(page.getByText("Validated & Ready")).toBeVisible()
    await expect(page.locator("text=Subject:").first()).toContainText("BPSC")

    // Dry-run must complete through the HTTP import route (not silently fail
    // on the 1 MB Server Action body limit).
    await expect(page.getByText("Merge Plan Preview:").first()).toBeVisible({ timeout: 60000 })
    await expect(page.getByText(/Preview check failed/i)).toHaveCount(0)

    await page.getByRole("button", { name: /Import & Publish Live/i }).click()

    await expect(page).toHaveURL(/\/admin\/tutorials\/[^/]+\/edit/, { timeout: 90000 })
    expect(serverActionRequests).toEqual([])

    const course = await prisma.course.findFirst({
      where: { title },
      include: { chapters: { include: { lessons: { include: { versions: true } } } } },
    })
    expect(course).not.toBeNull()
    expect(course!.status).toBe("PUBLISHED")
    expect(course!.isPublished).toBe(true)
    expect(course!.technology).toBe("bpsc")

    const lesson = course!.chapters[0].lessons[0]
    const blocks = lesson.versions[0].blocks as any[]
    expect(blocks[0].t).toBe("html")
    expect(blocks[0].x).toContain("94,163 sq km")
    expect(blocks[0].x).toContain("Source: Department of Tourism, Government of Bihar (MAPPLS).")
    expect(blocks[0].x).toContain("interactive-ok")

    const pageRes = await page.goto(`${BASE}/tutorials/${course!.slug}`, {
      waitUntil: "networkidle",
    })
    expect(pageRes?.status()).toBe(200)

    const iframe = page.locator("iframe").first()
    await expect(iframe).toBeVisible()
    const sandbox = await iframe.getAttribute("sandbox")
    expect(sandbox).toContain("allow-scripts")
    expect(sandbox).toContain("allow-popups")
    expect(sandbox).not.toContain("allow-same-origin")

    const frame = page.frameLocator("iframe").first()
    await expect(frame.locator("h1")).toContainText("Bihar Geography Lab Fixture")
    await expect(frame.locator("#out")).toContainText("interactive-ok")
    await expect(frame.locator("#quiz")).toContainText("Bihar quiz ready")
    await expect(frame.locator("#lazy-map")).toHaveCount(1)

    // Auto-height iframes never scroll internally; the embed bridge must make
    // lazy images load so embedded maps are visible without a scroll trigger.
    await expect
      .poll(async () => frame.locator("#lazy-map").evaluate((el: HTMLImageElement) => el.naturalWidth), {
        timeout: 15000,
      })
      .toBeGreaterThan(0)

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
    )
    expect(overflow).toBe(true)
  })
})
