import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  deduplicateSitemapEntries,
  isIndexableTutorialCourseSlug,
  normalizeSitemapUrl,
} from "../../lib/seo/sitemap-dedupe"
import { adaptContentEngineSeo } from "../../lib/seo/adapters/content-engine"
import {
  adaptTutorialDetailSeo,
  adaptTutorialLessonSeo,
  buildTutorialDetailJsonLd,
  formatTutorialCtrTitle,
  isTechTutorial,
} from "../../lib/seo/adapters/tutorials"
import {
  adaptPyqCategorySeo,
  adaptPyqsCatalogSeo,
} from "../../lib/seo/adapters/pyqs"

const BASE = "https://aspirantbook.com"

describe("SEO Indexing, CTR & Sitemap Dedupe", () => {
  it("normalizes and deduplicates sitemap URLs removing trailing slashes and queries", () => {
    assert.equal(
      normalizeSitemapUrl("https://aspirantbook.com/pyqs/bpsc/"),
      "https://aspirantbook.com/pyqs/bpsc"
    )
    assert.equal(
      normalizeSitemapUrl("https://aspirantbook.com/pyqs/bpsc?utm=test#top"),
      "https://aspirantbook.com/pyqs/bpsc"
    )
    assert.equal(
      normalizeSitemapUrl("https://aspirantbook.com/"),
      "https://aspirantbook.com/"
    )

    const result = deduplicateSitemapEntries([
      { url: `${BASE}/pyqs/bpsc`, priority: 0.9 },
      { url: `${BASE}/pyqs/bpsc/`, priority: 0.8 },
      { url: `${BASE}/pyqs/bpsc?ref=1`, priority: 0.7 },
      { url: `${BASE}/iet`, priority: 0.9 },
      { url: "", priority: 0.5 },
    ])

    assert.equal(result.entries.length, 2)
    assert.equal(result.removedCount, 3)
    assert.equal(result.entries[0].url, `${BASE}/pyqs/bpsc`)
    assert.equal(result.entries[0].priority, 0.9)
    assert.equal(result.entries[1].url, `${BASE}/iet`)
  })

  it("filters out video/excluded slugs from tutorial sitemap index", () => {
    assert.equal(isIndexableTutorialCourseSlug("agentic-engineering-zero-to-hero"), true)
    assert.equal(isIndexableTutorialCourseSlug("bpsc-video-course"), false)
    assert.equal(isIndexableTutorialCourseSlug("72nd-bpsc-prelims-current-affairs"), false)
    assert.equal(isIndexableTutorialCourseSlug(null), false)
  })

  it("produces high-CTR Q&A titles (<=60 chars) and answer-first descriptions (140-155 chars)", () => {
    const out = adaptContentEngineSeo(
      {
        id: "q1",
        shortId: "abc123",
        slug: "second-buddhist-council-location",
        q: "Where was the Second Buddhist Council held around 383 BCE under King Kalashoka?",
        o: ["Rajagriha", "Vaishali", "Pataliputra", "Kundalvana"],
        a: 1,
        exp: "Held at Vaishali around 383 BCE.",
        sub: "History",
        top: "Ancient History",
        exam: "BPSC",
        year: "2024",
        isPublished: true,
      },
      "en",
      BASE
    )

    assert.ok(out.title.length <= 60, `Expected <= 60 chars, got ${out.title.length}: "${out.title}"`)
    assert.ok(out.title.endsWith("| AspirantBook"), `Expected AspirantBook suffix: "${out.title}"`)
    assert.ok(out.description.startsWith("Answer: Vaishali."), `Expected answer-first desc: "${out.description}"`)
    assert.ok(
      out.description.length >= 140 && out.description.length <= 155,
      `Expected 140-155 chars, got ${out.description.length}: "${out.description}"`
    )
  })

  it("emits Article, TechArticle, BreadcrumbList with Person author & timestamps on tutorials", () => {
    const createdAt = "2026-01-10T00:00:00.000Z"
    const updatedAt = "2026-12-20T00:00:00.000Z"
    const detail = adaptTutorialDetailSeo(
      {
        id: "t1",
        title: "Agentic Engineering",
        slug: "agentic-engineering-zero-to-hero",
        description: "Production guide to agentic AI systems.",
        isPublished: true,
        status: "PUBLISHED",
        createdAt,
        updatedAt,
      },
      BASE
    )

    assert.ok(detail.title.length <= 60, `Tutorial title too long: ${detail.title.length} (${detail.title})`)
    const types = detail.jsonLd.map((s) => s["@type"])
    assert.ok(types.includes("BreadcrumbList"))
    assert.ok(types.includes("Article"))
    assert.ok(types.includes("TechArticle"))

    const tech = detail.jsonLd.find((s) => s["@type"] === "TechArticle") as any
    assert.equal(tech.datePublished, createdAt)
    assert.equal(tech.dateModified, updatedAt)
    assert.equal(tech.author["@type"], "Person")

    const lesson = adaptTutorialLessonSeo(
      { title: "Agentic Engineering", slug: "agentic-engineering-zero-to-hero" },
      {
        id: "l1",
        title: "Tool Calling",
        slug: "tool-calling-l1",
        createdAt,
        updatedAt,
      },
      BASE
    )
    assert.ok(lesson.title.length <= 60, `Lesson title too long: ${lesson.title.length} (${lesson.title})`)
    assert.ok(lesson.jsonLd.some((s) => s["@type"] === "Article"))
    assert.ok(lesson.jsonLd.some((s) => s["@type"] === "TechArticle"))

    const detailSchemas = buildTutorialDetailJsonLd(
      {
        title: "Agentic Engineering",
        slug: "agentic-engineering-zero-to-hero",
        createdAt,
        updatedAt,
      },
      BASE
    )
    assert.ok(detailSchemas.some((s) => s["@type"] === "TechArticle"))
  })

  it("adds freshness signals to PYQ hubs", () => {
    const catalog = adaptPyqsCatalogSeo(BASE)
    assert.ok(catalog.title.includes("2026–2027 Updated"))
    assert.ok(catalog.title.includes("Free PDF & Solved Paper"))

    const bpsc = adaptPyqCategorySeo({ name: "BPSC", slug: "bpsc" }, BASE)
    assert.ok(bpsc.title.includes("2026–2027 Updated"))
    assert.ok(bpsc.description.includes("Free PDF & solved paper"))
  })

  it("splits tutorial CTR title template between tech and exam categories", () => {
    assert.equal(isTechTutorial({ title: "GenAI Engineer", technology: "Skill & Tech" }), true)
    assert.equal(isTechTutorial({ title: "Agentic Engineering" }), true)
    assert.equal(isTechTutorial({ title: "Bihar Geography Lab", technology: "BPSC" }), false)
    assert.equal(isTechTutorial({ title: "BPSC Biology Notes", technology: "BPSC" }), false)

    const techTitle = formatTutorialCtrTitle("GenAI", { technology: "Skill & Tech" })
    assert.ok(techTitle.length <= 60)
    assert.ok(techTitle.includes("Guide") && techTitle.endsWith("| AspirantBook"))

    const examTitle = formatTutorialCtrTitle("History", { technology: "UPSC" })
    assert.ok(examTitle.length <= 60)
    assert.ok(examTitle.includes("Notes") && examTitle.endsWith("| AspirantBook"))
    assert.equal(examTitle.includes("Architecture"), false)
  })
})
