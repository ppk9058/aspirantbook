import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import {
  buildVersionedSolvedPaperKey,
  extractSingleLanguagePaper,
  validateSolvedPaperDocument,
} from "../../lib/pyqs/solved-schema"
import {
  buildDocumentFromTabularRows,
  parseCsvRows,
} from "../../scripts/import-solved-paper"

const baseMeta = {
  slug: "sample-multi-exam-2025",
  exam: "ssc",
  stage: "TIER-1",
  year: 2025,
  title: { en: "Sample Paper", hi: "नमूना प्रश्नपत्र" },
  shortTitle: { en: "Sample", hi: "नमूना" },
  languages: ["en", "hi"] as ("en" | "hi")[],
  sourceType: "OFFICIAL" as const,
  answerKeyStatus: "FINAL" as const,
  contentVersion: 2,
  status: "DRAFT" as const,
}

const sampleQ = (overrides: Record<string, unknown> = {}) => ({
  number: 1,
  sectionCode: "A",
  title: { en: "Q1 Title", hi: "प्र1 शीर्षक" },
  question: { en: "2 + 2 = ?", hi: "2 + 2 = ?" },
  options: [
    { letter: "A", text: { en: "3", hi: "3" } },
    { letter: "B", text: { en: "4", hi: "4" } },
    { letter: "C", text: { en: "5", hi: "5" } },
    { letter: "D", text: { en: "6", hi: "6" } },
  ],
  correctAnswers: ["B"],
  isDeleted: false,
  isMultipleCorrect: false,
  explanation: [],
  optionNotes: [],
  ...overrides,
})

describe("solved-schema & importer", () => {
  it("builds versioned per-language R2 keys", () => {
    assert.equal(
      buildVersionedSolvedPaperKey("67th-bpsc-prelims-solved", 3, "en"),
      "pyq-solved/67th-bpsc-prelims-solved/v3/en.json.gz"
    )
    assert.equal(
      buildVersionedSolvedPaperKey("67th-bpsc-prelims-solved", 3, "hi"),
      "pyq-solved/67th-bpsc-prelims-solved/v3/hi.json.gz"
    )
  })

  it("accepts valid 4-option, 5-option, multiple-correct, and deleted questions", () => {
    const doc = {
      schemaVersion: 1,
      meta: baseMeta,
      sections: [{ code: "A", title: { en: "GS" }, start: 1, end: 3, count: 3 }],
      passages: [{ id: "p1", text: { en: "Shared passage" } }],
      questions: [
        sampleQ({ number: 1, passageId: "p1" }),
        sampleQ({
          number: 2,
          options: [
            { letter: "A", text: { en: "1", hi: "1" } },
            { letter: "B", text: { en: "2", hi: "2" } },
            { letter: "C", text: { en: "3", hi: "3" } },
            { letter: "D", text: { en: "4", hi: "4" } },
            { letter: "E", text: { en: "None", hi: "कोई नहीं" } },
          ],
          correctAnswers: ["B", "E"],
          isMultipleCorrect: true,
        }),
        sampleQ({ number: 3, options: [], correctAnswers: [], isDeleted: true }),
      ],
    }
    const res = validateSolvedPaperDocument(doc)
    assert.equal(res.valid, true, res.errors.join("; "))
    assert.equal(res.stats.deletedCount, 1)
    assert.equal(res.stats.multipleCorrectCount, 1)
    assert.equal(res.stats.hasCompleteHindi, true)

    const enOnly = extractSingleLanguagePaper(doc as any, "en")
    assert.equal(enOnly.lang, "en")
    assert.equal(typeof enOnly.questions[0].question, "string")
    assert.equal(enOnly.questions[0].question, "2 + 2 = ?")

    const hiOnly = extractSingleLanguagePaper(doc as any, "hi")
    assert.equal(hiOnly.lang, "hi")
    assert.equal(hiOnly.questions[1].options[4].text, "कोई नहीं")
  })

  it("rejects duplicate question numbers, missing options, and invalid answer letters", () => {
    const doc = {
      schemaVersion: 1,
      meta: baseMeta,
      sections: [{ code: "A", title: { en: "GS" }, start: 1, end: 3, count: 3 }],
      passages: [],
      questions: [
        sampleQ({ number: 1 }),
        sampleQ({ number: 1 }), // duplicate
        sampleQ({ number: 2, options: [{ letter: "A", text: { en: "Only 1" } }] }), // missing options
        sampleQ({ number: 3, correctAnswers: ["E"] }), // E not in 4 options
      ],
    }
    const res = validateSolvedPaperDocument(doc)
    assert.equal(res.valid, false)
    assert.ok(res.errors.some((e) => e.includes("duplicate question number")))
    assert.ok(res.errors.some((e) => e.includes("expected 4 or 5 options")))
    assert.ok(res.errors.some((e) => e.includes('correct answer "E" is not present')))
  })

  it("parses sample CSV template and flags missing Hindi without auto-translating", () => {
    const raw = fs.readFileSync("templates/solved-paper-import-template.csv", "utf-8")
    const rows = parseCsvRows(raw)
    assert.equal(rows.length, 2)
    const doc = buildDocumentFromTabularRows(rows, {
      slug: "template-demo-2025",
      exam: "bpsc",
      stage: "PRELIMS",
      year: 2025,
      title: "Template Demo 2025",
      version: 1,
      sourceType: "OFFICIAL",
      answerKeyStatus: "PROVISIONAL",
    })
    const res = validateSolvedPaperDocument(doc)
    assert.equal(res.valid, true, res.errors.join("; "))
    assert.deepEqual(res.missingHindiQuestions, [2])
    assert.equal(res.stats.hasCompleteHindi, false)
    assert.equal(doc.questions[1].question.hi, undefined)
  })
})
