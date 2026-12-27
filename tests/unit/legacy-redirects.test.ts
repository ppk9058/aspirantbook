import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

import {
  LEGACY_REDIRECTS,
  resolveLegacyRedirect,
} from "@/lib/navigation/legacy-redirects"

const ROOT = process.cwd()
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf-8")

describe("legacy redirect map", () => {
  it("serves every retired URL as a permanent (308) redirect", () => {
    assert.ok(LEGACY_REDIRECTS.length >= 4)
    for (const rule of LEGACY_REDIRECTS) {
      assert.equal(rule.permanent, true, `${rule.source} must be a 308`)
      assert.ok(rule.destination.startsWith("/"), `${rule.source} destination must be internal`)
    }
  })

  it("redirects the merged purchase pages to /transactions", () => {
    assert.equal(resolveLegacyRedirect("/purchases"), "/transactions")
    assert.equal(resolveLegacyRedirect("/purchases/"), "/transactions")
    assert.equal(resolveLegacyRedirect("/books/orders"), "/transactions")
    assert.equal(resolveLegacyRedirect("/books/orders?tab=paid"), "/transactions")
  })

  it("moves Hindi Q&A from /hi/question-answer to /question-answer/hi", () => {
    assert.equal(resolveLegacyRedirect("/hi/question-answer"), "/question-answer/hi")
    assert.equal(
      resolveLegacyRedirect("/hi/question-answer/upsc-cse"),
      "/question-answer/hi/upsc-cse"
    )
    assert.equal(
      resolveLegacyRedirect("/hi/question-answer/upsc-cse/history/q-123"),
      "/question-answer/hi/upsc-cse/history/q-123"
    )
    assert.equal(
      resolveLegacyRedirect("/hi/question-answer/sitemap.xml"),
      "/question-answer/hi/sitemap.xml"
    )
  })

  it("leaves unrelated paths alone", () => {
    assert.equal(resolveLegacyRedirect("/question-answer"), null)
    assert.equal(resolveLegacyRedirect("/question-answer/hi"), null)
    assert.equal(resolveLegacyRedirect("/transactions"), null)
    assert.equal(resolveLegacyRedirect("/books"), null)
    assert.equal(resolveLegacyRedirect(""), null)
  })

  it("wires the same table into a single next.config.js redirects() alongside subscription redirects", async () => {
    const config = read("next.config.js")
    assert.match(config, /require\("\.\/config\/legacy-redirects\.json"\)/)
    const redirectDefs = config.match(/async redirects\s*\(/g) ?? []
    assert.equal(
      redirectDefs.length,
      1,
      "next.config.js must define async redirects() exactly once so rules are not overwritten"
    )

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const nextConfig = require(path.join(ROOT, "next.config.js"))
    const rules = await nextConfig.redirects()
    const sources = new Set(rules.map((r: { source: string }) => r.source))
    for (const required of [
      "/purchases",
      "/books/orders",
      "/hi/question-answer",
      "/hi/question-answer/:path*",
      "/subscription",
      "/subscription/:path*",
      "/settings/subscription",
      "/settings/subscription/:path*",
    ]) {
      assert.ok(sources.has(required), `next.config.js redirects() missing ${required}`)
    }
  })

  it("deleted the old route directories so no duplicate page can win", () => {
    assert.equal(fs.existsSync(path.join(ROOT, "app/hi/question-answer")), false)
    assert.equal(fs.existsSync(path.join(ROOT, "app/(dashboard)/purchases")), false)
    assert.equal(fs.existsSync(path.join(ROOT, "app/(dashboard)/books/orders")), false)
    assert.equal(fs.existsSync(path.join(ROOT, "app/question-answer/hi/page.tsx")), true)
  })
})
