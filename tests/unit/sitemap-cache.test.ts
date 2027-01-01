import { describe, it, beforeEach } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import {
  resolveSitemapEntries,
  resetSitemapCacheForTests,
  hasCachedSitemapForTests,
} from "@/lib/seo/sitemap-cache"

const ROOT = path.resolve(__dirname, "../..")

describe("resilient sitemap cache", () => {
  beforeEach(() => {
    resetSitemapCacheForTests()
    delete process.env.NEXT_PHASE
  })

  it("caches a complete runtime sitemap and serves last good copy on DB error", async () => {
    const good = [
      { url: "https://aspirantbook.com/", lastModified: new Date("2026-11-01") },
      { url: "https://aspirantbook.com/courses/demo", lastModified: new Date("2026-11-10") },
    ]
    const first = await resolveSitemapEntries("test", async () => good, {
      isComplete: (e) => e.length >= 2,
      ttlMs: 0,
    })
    assert.equal(first.length, 2)
    assert.equal(hasCachedSitemapForTests("test"), true)

    const fallback = await resolveSitemapEntries(
      "test",
      async () => {
        throw new Error("DB unreachable")
      },
      { isComplete: (e) => e.length >= 2, ttlMs: 0 }
    )
    assert.deepEqual(fallback, good)
  })

  it("never overwrites a good cached sitemap with an empty or partial result", async () => {
    const good = [
      { url: "https://aspirantbook.com/" },
      { url: "https://aspirantbook.com/courses/demo" },
    ]
    await resolveSitemapEntries("test", async () => good, {
      isComplete: (e) => e.length >= 2,
      ttlMs: 0,
    })

    const partial = [{ url: "https://aspirantbook.com/" }]
    const afterPartial = await resolveSitemapEntries("test", async () => partial, {
      isComplete: (e) => e.length >= 2,
      ttlMs: 0,
    })
    assert.deepEqual(afterPartial, good)
  })

  it("never caches a sitemap built during phase-production-build or empty cold start", async () => {
    process.env.NEXT_PHASE = "phase-production-build"
    const good = [
      { url: "https://aspirantbook.com/" },
      { url: "https://aspirantbook.com/courses/demo" },
    ]
    await resolveSitemapEntries("build", async () => good, {
      isComplete: (e) => e.length >= 2,
    })
    assert.equal(hasCachedSitemapForTests("build"), false)

    delete process.env.NEXT_PHASE
    await assert.rejects(
      () =>
        resolveSitemapEntries("cold-empty", async () => [], {
          isComplete: (e) => e.length > 0,
        }),
      /empty or incomplete/
    )
    assert.equal(hasCachedSitemapForTests("cold-empty"), false)
  })

  it("has no fabricated new Date() calls in Hindi Q&A sitemap", () => {
    const src = fs.readFileSync(path.join(ROOT, "app/question-answer/hi/sitemap.ts"), "utf-8")
    assert.equal(/new Date\s*\(/.test(src), false, "hi sitemap must not fabricate new Date()")
  })
})
