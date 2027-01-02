import { test, expect } from "@playwright/test"
import {
  createActor,
  loginAs,
  newNonce,
  prisma,
} from "./test-series-e2e-helpers"

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3045"

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
}

function metaContent(html: string, attr: "name" | "property", key: string): string | null {
  const re = new RegExp(
    `<meta[^>]+${attr}="${key}"[^>]+content="([^"]*)"|<meta[^>]+content="([^"]*)"[^>]+${attr}="${key}"`,
    "i"
  )
  const match = html.match(re)
  return match ? decodeHtmlEntities(match[1] ?? match[2] ?? "") : null
}

function linkHref(html: string, rel: string): string | null {
  const re = new RegExp(
    `<link[^>]+rel="${rel}"[^>]+href="([^"]*)"|<link[^>]+href="([^"]*)"[^>]+rel="${rel}"`,
    "i"
  )
  const match = html.match(re)
  return match ? match[1] ?? match[2] ?? null : null
}

function jsonLdTypes(html: string): string[] {
  const blocks = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
  return blocks.flatMap((block) => {
    try {
      const parsed = JSON.parse(block[1])
      return [parsed["@type"], ...(Array.isArray(parsed["@graph"]) ? parsed["@graph"].map((x: any) => x["@type"]) : [])].filter(Boolean)
    } catch {
      return []
    }
  })
}

test.describe("SEO live-audit fixes", () => {
  test.setTimeout(120_000)

  test("/iet title is not duplicated, metadata is complete, and SSR shows the guest CTA", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/iet`)
    expect(res.status()).toBe(200)
    const html = await res.text()

    expect(html).toContain("<title>Elimination Techniques (IET) | AspirantBook</title>")
    expect(html).not.toContain("AspirantBook | AspirantBook")
    expect(linkHref(html, "canonical")).toBe(`${BASE_URL}/iet`)
    expect(metaContent(html, "name", "robots")).toBe("index, follow")
    expect(metaContent(html, "property", "og:title")).toBe("Elimination Techniques (IET) | AspirantBook")
    expect(metaContent(html, "name", "twitter:title")).toBe("Elimination Techniques (IET) | AspirantBook")
    expect(html).not.toContain("Checking access…")
  })

  test("/test-series server HTML never ships 'Checking access…' and shows normal guest pass CTA", async ({ request, page }) => {
    const res = await request.get(`${BASE_URL}/test-series`)
    expect(res.status()).toBe(200)
    const html = await res.text()
    expect(html).not.toContain("Checking access…")
    expect(html).toContain("Unlock All Exam Test Series with Pass")
    expect(html).toContain("Get Pass")

    await page.goto(`${BASE_URL}/test-series`, { waitUntil: "networkidle" })
    await expect(page.getByRole("button", { name: /Get Pass/i }).first()).toBeEnabled()
    expect(await page.getByText("Checking access…").count()).toBe(0)
  })

  test("/shipping has canonical metadata, single title suffix, and its own OG/Twitter tags", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/shipping`)
    expect(res.status()).toBe(200)
    const html = await res.text()

    expect(html).toContain("<title>Shipping &amp; Digital Delivery Policy | AspirantBook</title>")
    expect(html).not.toContain("AspirantBook | AspirantBook")
    expect(linkHref(html, "canonical")).toBe(`${BASE_URL}/shipping`)
    expect(metaContent(html, "name", "robots")).toBe("index, follow")
    expect(metaContent(html, "property", "og:title")).toBe(
      "Shipping & Digital Delivery Policy | AspirantBook"
    )
    expect(metaContent(html, "name", "twitter:title")).toBe(
      "Shipping & Digital Delivery Policy | AspirantBook"
    )
  })

  test("clean /question-answer hubs are indexable with own social tags", async ({ request }) => {
    const hub = await request.get(`${BASE_URL}/question-answer`)
    expect(hub.status()).toBe(200)
    const hubHtml = await hub.text()
    expect(metaContent(hubHtml, "name", "robots")).toBe("index, follow")
    expect(linkHref(hubHtml, "canonical")).toBe(`${BASE_URL}/question-answer`)
    expect(metaContent(hubHtml, "property", "og:title")).toBe(
      "Competitive Exam Previous Year Questions (PYQs) | AspirantBook"
    )

    const nonce = newNonce()
    const seed = await prisma.contentEngineQuestion.create({
      data: {
        shortId: `qa-${nonce}`.toLowerCase(),
        textHash: `hash-${nonce}`.toLowerCase(),
        q: "E2E audit BPSC sample question",
        options: ["A", "B", "C", "D"],
        answer: "A",
        answerIndex: 0,
        exam: "BPSC",
        year: "2024",
        sub: "Indian Polity",
        top: "Constitution",
        slug: `e2e-audit-qa-${nonce}`.toLowerCase(),
        status: "PUBLISHED",
        isPublished: true,
        publishedAt: new Date(),
      },
    })
    try {
      const examHub = await request.get(`${BASE_URL}/question-answer/bpsc`)
      expect(examHub.status()).toBe(200)
      const examHtml = await examHub.text()
      expect(metaContent(examHtml, "name", "robots")).toBe("index, follow")
      expect(linkHref(examHtml, "canonical")).toBe(`${BASE_URL}/question-answer/bpsc`)
      expect(metaContent(examHtml, "property", "og:title")).toContain("BPSC")
      expect(metaContent(examHtml, "property", "og:title")).not.toBe(
        "AspirantBook - Interactive Learning Platform & Test Series"
      )
    } finally {
      await prisma.contentEngineQuestion.deleteMany({ where: { id: seed.id } }).catch(() => undefined)
    }
  })

  test("Q&A filter URLs are noindex, follow and canonicalize to the clean hub", async ({ request }) => {
    for (const query of ["exam=bpsc", "year=2024", "subject=polity", "topic=polity"]) {
      const res = await request.get(`${BASE_URL}/question-answer?${query}`)
      expect(res.status(), query).toBe(200)
      const html = await res.text()
      expect(metaContent(html, "name", "robots"), query).toBe("noindex, follow")
      expect(linkHref(html, "canonical"), query).toBe(`${BASE_URL}/question-answer`)
      expect(metaContent(html, "property", "og:title"), query).toBe(
        "Competitive Exam Previous Year Questions (PYQs) | AspirantBook"
      )
    }
  })

  test("/bpsc keeps visible FAQ but emits no FAQPage JSON-LD", async ({ page }) => {
    await page.goto(`${BASE_URL}/bpsc`, { waitUntil: "domcontentloaded" })
    await expect(page.getByRole("heading", { name: "Frequently Asked Questions" })).toBeVisible()

    const types = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
      nodes.flatMap((node) => {
        try {
          const data = JSON.parse(node.textContent || "{}")
          return Array.isArray(data) ? data.map((item) => item["@type"]) : [data["@type"]]
        } catch {
          return []
        }
      })
    )
    expect(types).not.toContain("FAQPage")
    expect(types).toContain("CollectionPage")
    expect(types).toContain("BreadcrumbList")
  })

  test("/courses emits exactly one BreadcrumbList JSON-LD block", async ({ request }) => {
    const res = await request.get(`${BASE_URL}/courses`)
    expect(res.status()).toBe(200)
    const html = await res.text()
    const blocks = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    const breadcrumbBlocks = blocks.filter((block) => {
      try {
        const data = JSON.parse(block[1])
        return data["@type"] === "BreadcrumbList"
      } catch {
        return false
      }
    })
    expect(breadcrumbBlocks.length).toBe(1)
    expect(jsonLdTypes(html)).toContain("ItemList")
  })

  test("private pages are noindex, nofollow with a single title suffix", async ({ page }) => {
    const nonce = newNonce()
    const actor = await createActor(nonce, "FREE", "seo-private")
    try {
      await loginAs(page, actor.email)

      for (const route of [
        "/dashboard",
        "/profile",
        "/settings",
        "/transactions",
        "/my-tests",
        "/books/cart",
        "/checkout",
      ]) {
        const res = await page.request.get(`${BASE_URL}${route}`)
        const html = await res.text()
        const titleMatch = html.match(/<title>([^<]*)<\/title>/i)
        const title = decodeHtmlEntities(titleMatch?.[1] ?? "")
        expect(metaContent(html, "name", "robots"), route).toBe("noindex, nofollow")
        expect(title, route).not.toContain("AspirantBook | AspirantBook")
        expect(title, route).toContain("AspirantBook")
        expect(metaContent(html, "property", "og:title"), route).not.toBe(
          "AspirantBook - Interactive Learning Platform & Test Series"
        )
      }
    } finally {
      await prisma.user.deleteMany({ where: { id: actor.id } }).catch(() => undefined)
    }
  })

  test.describe("BPSC /pyqs hero reflects real published papers and sub-exams", () => {
    const slugs = ["e2e-audit-bpsc-paper-2024", "e2e-audit-bpsc-paper-2025"]
    let categoryId = ""

    test.beforeAll(async () => {
      const category = await prisma.pyqCategory.findFirst({ where: { slug: "bpsc" } })
      expect(category, "test DB must have bpsc category").toBeTruthy()
      categoryId = category!.id
      await prisma.pyqPaper.deleteMany({ where: { slug: { in: slugs } } })
      await prisma.pyqPaper.createMany({
        data: [
          {
            categoryId,
            title: "E2E Audit BPSC 70th Paper",
            slug: slugs[0],
            year: 2024,
            paperPdfUrl: "https://example.test/e2e-bpsc-2024.pdf",
            status: "PUBLISHED",
          },
          {
            categoryId,
            title: "E2E Audit BPSC 71st Paper",
            slug: slugs[1],
            year: 2025,
            paperPdfUrl: "https://example.test/e2e-bpsc-2025.pdf",
            status: "PUBLISHED",
          },
        ],
      })
    })

    test.afterAll(async () => {
      await prisma.pyqPaper.deleteMany({ where: { slug: { in: slugs } } })
    })

    test("hero and meta description use real paper count/years and hide empty sub-exam claims", async ({ request }) => {
      const res = await request.get(`${BASE_URL}/pyqs/bpsc`)
      expect(res.status()).toBe(200)
      const html = await res.text()

      expect(html).toContain("2 official BPSC previous year papers (2024–2025).")
      expect(html).not.toContain("CDPO, AEDO &amp; TRE")
      expect(html).not.toContain("Available Sub-Exams &amp; Streams")
      expect(metaContent(html, "name", "description")).toContain(
        "2 official BPSC previous year papers (2024–2025)."
      )
      expect(metaContent(html, "property", "og:description")).toContain(
        "2 official BPSC previous year papers (2024–2025)."
      )
    })
  })

  test("changed public pages have no horizontal overflow at 360px and 1440px", async ({ page }) => {
    const routes = [
      "/iet",
      "/shipping",
      "/question-answer",
      "/question-answer?exam=bpsc",
      "/bpsc",
      "/courses",
      "/pyqs/bpsc",
    ]
    for (const width of [360, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const route of routes) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: "domcontentloaded" })
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )
        expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(1)
        await expect(page.locator("h1").first(), `${route} at ${width}px`).toBeVisible()
      }
    }
  })
})
