import { describe, it, beforeEach } from "node:test"
import assert from "node:assert/strict"
import {
  buildSolvedPaperJsonKey,
  clearSolvedPaperCache,
  decodeSolvedPaperPayload,
  encodeSolvedPaperPayload,
  loadSolvedPaperPayload,
} from "../../lib/pyqs/solved-paper-loader"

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

  it("loads all 5 BPSC solved papers (150 Qs each) via local fallback and caches in memory", async () => {
    const slugs = [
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
})
