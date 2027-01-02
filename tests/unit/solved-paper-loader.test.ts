import { describe, it, beforeEach } from "node:test"
import assert from "node:assert/strict"
import {
  buildSolvedPaperJsonKey,
  clearSolvedPaperCache,
  decodeSolvedPaperPayload,
  encodeSolvedPaperPayload,
  loadSolvedPaperForRender,
  loadSolvedPaperPayload,
} from "../../lib/pyqs/solved-paper-loader"

import {
  SOLVED_PAPERS_REGISTRY,
  mergePyqPapersWithSolved,
} from "../../lib/pyqs/solved-papers"

describe("solved-paper-loader", () => {
  beforeEach(() => {
    clearSolvedPaperCache()
  })

  it("builds a safe canonical R2 gzipped JSON key", () => {
    assert.equal(
      buildSolvedPaperJsonKey("67th-bpsc-prelims-solved"),
      "pyq-solved/67th-bpsc-prelims-solved.json.gz"
    )
    assert.equal(
      buildSolvedPaperJsonKey("../Evil Slug!"),
      "pyq-solved/evilslug.json.gz"
    )
  })

  it("round-trips gzipped and plain JSON buffers cleanly", async () => {
    const sample = await loadSolvedPaperPayload("69th-bpsc-prelims-solved", {
      preferLocal: true,
    })
    assert.ok(sample, "Expected 69th local fallback payload")
    assert.equal(sample.questions.length, 150)

    const gz = encodeSolvedPaperPayload(sample)
    assert.equal(gz[0], 0x1f)
    assert.equal(gz[1], 0x8b)

    const fromGz = decodeSolvedPaperPayload(gz)
    assert.equal(fromGz.meta.slug, "69th-bpsc-prelims-solved")
    assert.equal(fromGz.questions.length, 150)

    const plain = Buffer.from(JSON.stringify(sample), "utf-8")
    const fromPlain = decodeSolvedPaperPayload(plain)
    assert.equal(fromPlain.questions.length, 150)
    assert.ok(gz.byteLength < plain.byteLength, "Gzipped payload should be smaller than raw JSON")
  })

  it("loads all 6 BPSC solved papers (150 Qs each) via local fallback and caches in memory", async () => {
    const slugs = [
      "66th-bpsc-prelims-solved",
      "67th-bpsc-prelims-solved",
      "68th-bpsc-prelims-solved",
      "69th-bpsc-prelims-solved",
      "70th-bpsc-prelims-solved",
      "71st-bpsc-prelims-solved",
    ]
    for (const slug of slugs) {
      const first = await loadSolvedPaperPayload(slug, { preferLocal: true })
      assert.ok(first, `Missing payload for ${slug}`)
      assert.equal(first.questions.length, 150, `Expected 150 questions for ${slug}`)

      const second = await loadSolvedPaperPayload(slug, { preferLocal: true })
      assert.equal(second, first, `Expected cached reference for ${slug}`)
    }

    clearSolvedPaperCache("67th-bpsc-prelims-solved")
    const unknown = await loadSolvedPaperPayload("nonexistent-paper", { preferLocal: true })
    assert.equal(unknown, null)
  })

  it("caches the converted single-language paper on the local fallback path", async () => {
    const first = await loadSolvedPaperForRender({
      slug: "71st-bpsc-prelims-solved",
      lang: "en",
      r2Key: null,
    })
    const second = await loadSolvedPaperForRender({
      slug: "71st-bpsc-prelims-solved",
      lang: "en",
      r2Key: null,
    })
    assert.ok(first)
    assert.equal(second, first, "Expected cached SingleLangSolvedPaper reference")
    assert.equal(first.questions.length, 150)

    clearSolvedPaperCache("71st-bpsc-prelims-solved")
    const third = await loadSolvedPaperForRender({
      slug: "71st-bpsc-prelims-solved",
      lang: "en",
      r2Key: null,
    })
    assert.ok(third)
    assert.notEqual(third, first, "Expected clearSolvedPaperCache to invalidate unified cache")
  })

  it("keeps 66th answer key status UNOFFICIAL and merges with existing 66th PDF card", () => {
    const entry = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === "66th-bpsc-prelims-solved")
    assert.ok(entry, "Expected 66th entry in SOLVED_PAPERS_REGISTRY")
    assert.equal(entry.answerKeyStatus, "UNOFFICIAL")
    assert.equal(entry.year, 2020)
    assert.equal(entry.questionCount, 150)

    const mockPdfPaper = {
      id: "pdf-66",
      title: "66th BPSC Prelims Official Paper",
      slug: "66th-bpsc-prelims-2020",
      year: 2020,
      stage: "PRELIMS",
      category: { name: "BPSC", slug: "bpsc", badgeColor: null },
    }
    const merged = mergePyqPapersWithSolved([mockPdfPaper])
    const card = merged.find((c) => c.paper?.id === "pdf-66")
    assert.ok(card, "Expected merged 66th card")
    assert.equal(card.solved?.slug, "66th-bpsc-prelims-solved")
    assert.equal(card.solved?.href, "/pyqs/66th-bpsc-prelims-solved")
  })
})
