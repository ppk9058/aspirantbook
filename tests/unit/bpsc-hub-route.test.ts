import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { describe, it } from "node:test"
import { generateMetadata } from "@/app/bpsc/page"

const ROOT = process.cwd()

describe("/bpsc SEO hub regression", () => {
  it("defines both app/bpsc/page.tsx and app/bpsc/layout.tsx inside DashboardShell", () => {
    const pagePath = path.join(ROOT, "app/bpsc/page.tsx")
    const layoutPath = path.join(ROOT, "app/bpsc/layout.tsx")
    assert.equal(fs.existsSync(pagePath), true, "app/bpsc/page.tsx must exist")
    assert.equal(fs.existsSync(layoutPath), true, "app/bpsc/layout.tsx must exist")

    const layoutSrc = fs.readFileSync(layoutPath, "utf-8")
    assert.match(layoutSrc, /DashboardShell/, "app/bpsc/layout.tsx must use DashboardShell")
  })

  it("exports indexable SEO metadata with /bpsc canonical and social cards", async () => {
    const savedSiteUrl = process.env.NEXT_PUBLIC_SITE_URL
    process.env.NEXT_PUBLIC_SITE_URL = "https://aspirantbook.com"
    try {
      const metadata = await generateMetadata()
      assert.match(String(metadata.title), /BPSC/i)
      assert.match(String(metadata.description), /71st|70th/i)
      assert.equal(metadata.alternates?.canonical, "https://aspirantbook.com/bpsc")
      assert.ok(metadata.openGraph, "openGraph metadata must be present")
      assert.ok(metadata.twitter, "twitter metadata must be present")
    } finally {
      if (savedSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL
      else process.env.NEXT_PUBLIC_SITE_URL = savedSiteUrl
    }
  })

  it("includes JSON-LD structured data, both solved papers, Q&A set links, and theme tokens only", () => {
    const src = fs.readFileSync(path.join(ROOT, "app/bpsc/page.tsx"), "utf-8")
    assert.match(src, /SeoJsonLd/, "must render structured data via SeoJsonLd")
    assert.match(src, /CollectionPage/, "must include CollectionPage schema")
    assert.match(src, /buildBreadcrumbListJsonLd/, "must include BreadcrumbList schema")
    assert.equal(/buildFaqJsonLd|FAQPage/.test(src), false, "must not emit FAQPage JSON-LD")
    assert.match(src, /\/pyqs\/71st-bpsc-prelims-solved/, "must link 71st solved paper")
    assert.match(src, /\/pyqs\/70th-bpsc-prelims-solved/, "must link 70th solved paper")
    assert.match(src, /\/question-answer\/71st-bpsc-prelims\/set-/, "must link 71st Q&A sets")
    assert.match(src, /\/question-answer\/70th-bpsc-prelims\/set-/, "must link 70th Q&A sets")
    assert.match(src, /\/pyqs\/bpsc/, "must link existing BPSC PYQ archive")
    assert.match(src, /\/question-answer\/bpsc/, "must link existing BPSC Q&A bank")
    assert.equal(/#[0-9a-fA-F]{3,6}/.test(src), false, "must not hardcode hex colors")
  })

  it("adds /bpsc to app/sitemap.ts", () => {
    const sitemapSrc = fs.readFileSync(path.join(ROOT, "app/sitemap.ts"), "utf-8")
    assert.match(sitemapSrc, /\/bpsc/, "app/sitemap.ts must include /bpsc")
  })
})
