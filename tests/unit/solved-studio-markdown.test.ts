import test from "node:test"
import assert from "node:assert/strict"
import { parseSolvedPaperMarkdown } from "@/lib/pyqs/solved-markdown"
import { validateSolvedPaperDocument } from "@/lib/pyqs/solved-schema"
import { toSolvedPaperEntry, type SolvedPaperMetaRecord } from "@/lib/pyqs/solved-metadata"
import { mergePyqPapersWithSolved } from "@/lib/pyqs/solved-papers"
import { convertLegacyBpscPaperToDocument, LEGACY_BPSC_SLUGS } from "@/lib/pyqs/solved-legacy-convert"

test("parseSolvedPaperMarkdown parses frontmatter, options, deleted answer, and passes validation", () => {
  const md = `---
slug: 72nd-bpsc-prelims-solved
exam: bpsc
stage: PRELIMS
year: 2026
title: 72nd BPSC Prelims Solved Paper
shortTitle: 72nd BPSC Prelims
sourceType: OFFICIAL
answerKeyStatus: PROVISIONAL
contentVersion: 1
---

## Q1. Capital of Bihar
What is the capital of Bihar?

A) Gaya
B) Patna
C) Bhagalpur
D) Muzaffarpur
E) None of the above

**Answer:** B

### Explanation
Patna is the capital and largest city of Bihar.

## Q2. Deleted sample question
Which option was deleted by the commission?

A) One
B) Two
C) Three
D) Four

Answer: DELETED

Explanation: Question was officially deleted.
`
  const doc = parseSolvedPaperMarkdown(md)
  assert.equal(doc.meta.slug, "72nd-bpsc-prelims-solved")
  assert.equal(doc.meta.exam, "bpsc")
  assert.equal(doc.meta.year, 2026)
  assert.equal(doc.questions.length, 2)
  assert.deepEqual(doc.questions[0].correctAnswers, ["B"])
  assert.equal(doc.questions[0].options.length, 5)
  assert.equal(doc.questions[1].isDeleted, true)
  assert.deepEqual(doc.questions[1].correctAnswers, [])

  const validation = validateSolvedPaperDocument(doc)
  assert.equal(validation.valid, true, validation.errors.join("; "))
})

test("mergePyqPapersWithSolved includes dynamically published DB SolvedPaper not in static registry", () => {
  const dynamicMeta: SolvedPaperMetaRecord = {
    slug: "66th-bpsc-prelims-solved",
    exam: "bpsc",
    stage: "PRELIMS",
    year: 2020,
    title: "66th BPSC Prelims — Complete Solved Question Paper (150 Questions)",
    shortTitle: "66th BPSC Prelims (Series A)",
    description: "Booklet Series A",
    languages: ["en"],
    questionCount: 150,
    sourceType: "OFFICIAL",
    answerKeyStatus: "UNOFFICIAL",
    r2Key: "pyq-solved/66th-bpsc-prelims-solved/v1/en.json.gz",
    r2KeyHi: null,
    r2PdfKey: null,
    contentVersion: 1,
    status: "PUBLISHED",
    updatedAt: new Date("2026-12-30T00:00:00Z"),
    fromFallback: false,
  }

  const entry = toSolvedPaperEntry(dynamicMeta)
  assert.equal(entry.href, "/pyqs/66th-bpsc-prelims-solved")

  const merged = mergePyqPapersWithSolved([], { solvedEntries: [entry] })
  assert.equal(merged.length, 1)
  assert.equal(merged[0].solved?.slug, "66th-bpsc-prelims-solved")
  assert.equal(merged[0].year, 2020)
})

test("convertLegacyBpscPaperToDocument produces valid SolvedPaperDocument for all 67th–71st papers", async () => {
  for (const slug of LEGACY_BPSC_SLUGS) {
    const doc = await convertLegacyBpscPaperToDocument(slug)
    assert.equal(doc.meta.slug, slug)
    assert.equal(doc.questions.length, 150, `${slug} should have 150 questions`)
    const validation = validateSolvedPaperDocument(doc)
    assert.equal(validation.valid, true, `${slug} validation errors: ${validation.errors.join("; ")}`)
  }
})
