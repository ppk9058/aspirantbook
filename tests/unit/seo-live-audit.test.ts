import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { describe, it } from "node:test"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { adaptCoursesCatalogSeo } from "@/lib/seo/adapters/courses"
import {
  adaptPyqCategorySeo,
  buildPyqCategoryDescription,
} from "@/lib/seo/adapters/pyqs"
import { ExamSolvedPapersTable } from "@/components/pyqs/solved/ExamSolvedPapersTable"
import { generateMetadata as generateQaMetadata } from "@/app/question-answer/page"
import { metadata as ietMetadata } from "@/app/(dashboard)/iet/page"

Object.assign(globalThis, { React })

const ROOT = path.resolve(__dirname, "../..")
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8")
const BASE = "https://aspirantbook.com"

describe("courses catalog JSON-LD emits one BreadcrumbList", () => {
  it("builds one BreadcrumbList plus the ItemList without duplicating breadcrumbs", () => {
    const seo = adaptCoursesCatalogSeo(
      [{ title: "72nd BPSC Prelims Current Affairs", slug: "72nd-bpsc-prelims-current-affairs" }],
      BASE
    )
    const types = seo.jsonLd.map((schema) => schema["@type"])
    assert.equal(types.filter((t) => t === "BreadcrumbList").length, 1)
    assert.equal(types.filter((t) => t === "ItemList").length, 1)
  })
})

describe("/pyqs/[exam] hero copy comes from real published papers", () => {
  it("derives paper count, year range, and solved count from real data", () => {
    const description = buildPyqCategoryDescription(
      { name: "BPSC", description: "Official Previous Year Papers for 70th, 69th, 68th, 67th CCE, CDPO, AEDO & TRE." },
      [{ year: 2025 }, { year: 2024 }, { year: 2023 }, { year: 2023 }, { year: 2022 }, { year: 2020 }],
      5
    )
    assert.equal(
      description,
      "6 official BPSC previous year papers (2020–2025). 5 solved papers with answers and detailed explanations are also available."
    )
    assert.equal(/CDPO|AEDO|TRE/.test(description), false)
  })

  it("falls back to the stored description only when no published papers exist", () => {
    const description = buildPyqCategoryDescription(
      { name: "BPSC", description: "Stored description" },
      [],
      0
    )
    assert.equal(description, "Stored description")
  })

  it("uses the derived description in category SEO metadata", () => {
    const description = buildPyqCategoryDescription(
      { name: "UPPSC" },
      [{ year: 2020 }, { year: 2025 }],
      2
    )
    const uppscSeo = adaptPyqCategorySeo({ name: "UPPSC", slug: "uppsc", description }, BASE)
    assert.equal(uppscSeo.description, description)
    assert.equal(uppscSeo.canonicalUrl, "https://aspirantbook.com/pyqs/uppsc")

    // BPSC hub uses the freshness-optimized SEO description
    const bpscSeo = adaptPyqCategorySeo({ name: "BPSC", slug: "bpsc", description }, BASE)
    assert.ok(bpscSeo.description.includes("2026–2027 Updated"))
    assert.equal(bpscSeo.canonicalUrl, "https://aspirantbook.com/pyqs/bpsc")
  })
})

describe("solved papers table hides Hindi when no paper has Hindi", () => {
  const row = {
    slug: "71st-bpsc-prelims-solved",
    title: "71st BPSC Prelims — Complete Solved Question Paper",
    shortTitle: "71st BPSC Prelims",
    year: 2025,
    solvedCount: 150,
    totalCount: 150,
    answerKeyStatus: "FINAL" as const,
    hasEnglish: true,
    hasHindi: false,
    englishHref: "/pyqs/71st-bpsc-prelims-solved",
    hindiHref: null,
    pdfHref: "/api/pyqs/solved/71st-bpsc-prelims-solved/pdf",
  }

  it("omits the Hindi column header and cell when all papers are English-only", () => {
    const html = renderToStaticMarkup(
      React.createElement(ExamSolvedPapersTable, { examName: "BPSC", papers: [row] })
    )
    assert.equal(html.includes(">Hindi<"), false)
    assert.equal(html.includes("हिन्दी"), false)
    assert.ok(html.includes(">English<"))
  })

  it("shows the Hindi column as soon as at least one paper has Hindi", () => {
    const html = renderToStaticMarkup(
      React.createElement(ExamSolvedPapersTable, {
        examName: "BPSC",
        papers: [{ ...row, hasHindi: true, hindiHref: "/pyqs/71st-bpsc-prelims-solved/hi" }],
      })
    )
    assert.ok(html.includes(">Hindi<"))
    assert.ok(html.includes("हिन्दी"))
  })
})

describe("Q&A filter URLs are noindex, follow; clean hub stays indexable", () => {
  const savedSiteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const withSiteUrl = async () => {
    process.env.NEXT_PUBLIC_SITE_URL = BASE
  }
  const restore = () => {
    if (savedSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL
    else process.env.NEXT_PUBLIC_SITE_URL = savedSiteUrl
  }

  it("clean hub has index/follow, canonical, and page-specific OG/Twitter", async () => {
    await withSiteUrl()
    try {
      const meta = await generateQaMetadata({ searchParams: Promise.resolve({}) })
      assert.equal(meta.robots, "index, follow")
      assert.equal((meta.alternates as any)?.canonical, "https://aspirantbook.com/question-answer")
      assert.equal((meta.openGraph as any)?.title, "Competitive Exam Previous Year Questions (PYQs) | AspirantBook")
      assert.equal((meta.twitter as any)?.title, "Competitive Exam Previous Year Questions (PYQs) | AspirantBook")
      assert.ok(String(meta.title).includes("Competitive Exam Previous Year Questions (PYQs)"))
    } finally {
      restore()
    }
  })

  it("each filter param produces noindex, follow with canonical to the clean hub", async () => {
    await withSiteUrl()
    try {
      for (const filter of [
        { exam: "bpsc" },
        { year: "2024" },
        { subject: "polity" },
        { topic: "polity" },
      ]) {
        const meta = await generateQaMetadata({ searchParams: Promise.resolve(filter) })
        assert.equal(meta.robots, "noindex, follow", JSON.stringify(filter))
        assert.equal((meta.alternates as any)?.canonical, "https://aspirantbook.com/question-answer")
        assert.equal((meta.openGraph as any)?.url, "https://aspirantbook.com/question-answer")
        assert.equal((meta.openGraph as any)?.title, "Competitive Exam Previous Year Questions (PYQs) | AspirantBook")
      }
    } finally {
      restore()
    }
  })
})

describe("metadata fixes for /iet, /shipping, and private pages", () => {
  it("/iet title has a single AspirantBook suffix, canonical, robots, and social tags", () => {
    assert.deepEqual(ietMetadata.title, { absolute: "UPSC Prelims Elimination Techniques (IET) & MCQ Tool" })
    assert.match(String((ietMetadata.alternates as any)?.canonical), /\/iet$/)
    assert.equal(ietMetadata.robots, "index, follow")
    assert.ok(ietMetadata.openGraph && ietMetadata.twitter)
  })

  it("/shipping uses the static page SEO adapter with absolute title and canonical", () => {
    const src = read("app/shipping/page.tsx")
    assert.match(src, /adaptStaticPageSeo\(/)
    assert.match(src, /canonicalPath: "\/shipping"/)
    assert.match(src, /titleAbsolute: true/)
  })

  it("private pages emit buildMetadata noindex, nofollow metadata", () => {
    for (const rel of [
      "app/(dashboard)/dashboard/page.tsx",
      "app/(dashboard)/profile/page.tsx",
      "app/(dashboard)/settings/page.tsx",
      "app/(dashboard)/transactions/page.tsx",
      "app/(dashboard)/my-tests/page.tsx",
      "app/(dashboard)/books/cart/layout.tsx",
      "app/checkout/layout.tsx",
    ]) {
      const src = read(rel)
      assert.match(src, /buildMetadata\(/, `${rel} must use buildMetadata`)
      assert.match(src, /isIndexable: false/, `${rel} must be noindex`)
      assert.match(src, /noFollow: true/, `${rel} must be nofollow`)
      assert.match(src, /titleAbsolute: true/, `${rel} must not duplicate the title suffix`)
    }
  })

  it("/my-tests no longer renders the duplicated '| AspirantBook | AspirantBook' title", () => {
    const src = read("app/(dashboard)/my-tests/page.tsx")
    assert.equal(src.includes('title: "My Tests | AspirantBook",\n    description'), true)
    assert.match(src, /titleAbsolute: true/)
  })
})
