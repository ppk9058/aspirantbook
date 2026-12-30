import fs from "node:fs/promises"
import path from "node:path"
import test from "node:test"
import assert from "node:assert/strict"
import { parseSolvedPaperMarkdown } from "@/lib/pyqs/solved-markdown"
import { buildDocumentFromTabularRows, parseCsvRows } from "@/lib/pyqs/solved-csv"
import { extractSingleLanguagePaper, validateSolvedPaperDocument } from "@/lib/pyqs/solved-schema"
import { toSolvedPaperEntry, type SolvedPaperMetaRecord } from "@/lib/pyqs/solved-metadata"
import { mergePyqPapersWithSolved } from "@/lib/pyqs/solved-papers"

function build100QuestionSscMarkdown(): string {
  const sections = [
    { code: "A", title: "General Intelligence & Reasoning" },
    { code: "B", title: "General Awareness" },
    { code: "C", title: "Quantitative Aptitude" },
    { code: "D", title: "English Comprehension" },
  ]
  const letters = ["A", "B", "C", "D"]
  const parts: string[] = [
    "---",
    "slug: ssc-cgl-2026-tier-1-shift-1-solved",
    "exam: ssc",
    "examName: SSC CGL",
    "stage: PRELIMS",
    "year: 2026",
    "shift: Shift 1",
    "title: SSC CGL 2026 Tier-1 (Shift 1) — Complete Solved Paper",
    "shortTitle: SSC CGL 2026 Tier-1 (Shift 1)",
    "totalMarks: 200",
    "durationMinutes: 60",
    "marksPerQuestion: 2",
    "negativeMarks: 0.5",
    "sourceType: MEMORY_BASED",
    "answerKeyStatus: PROVISIONAL",
    "contentVersion: 1",
    "---",
    "",
  ]

  let qNum = 1
  for (const sec of sections) {
    parts.push(`# Section ${sec.code}: ${sec.title}`, "")
    for (let i = 0; i < 25; i++, qNum++) {
      const ans = qNum === 100 ? "DELETED" : letters[(qNum - 1) % 4]
      parts.push(`## Q${qNum}. ${sec.title} Question ${i + 1}`)
      parts.push(`Sample stem for SSC question ${qNum} with math symbol √(${qNum + 1}).`)
      if (qNum === 1) {
        parts.push("**Question (HI):** एसएससी प्रश्न 1 का हिंदी नमूना।")
      }
      if (qNum === 51) {
        parts.push("![Triangle diagram for Q51](/images/pyq/ssc-q51.png)")
      }
      parts.push(
        "A) Option Alpha",
        "B) Option Beta",
        "C) Option Gamma",
        "D) Option Delta"
      )
      if (qNum === 1) {
        parts.push("**A (HI):** विकल्प अल्फा", "**B (HI):** विकल्प बीटा", "**C (HI):** विकल्प गामा", "**D (HI):** विकल्प डेल्टा")
      }
      parts.push(`**Answer:** ${ans}`, "", "### Explanation")
      parts.push(`Detailed reasoning for question ${qNum}.`)
      if (sec.code === "C") {
        parts.push(`**Formula:** x = (${qNum} * 2) / 2`)
      }
      if (qNum === 52) {
        parts.push("$$a^2 + b^2 = c^2$$")
      }
      parts.push("")
    }
  }
  return parts.join("\n")
}

test("fixed .md template parses and validates cleanly", async () => {
  const raw = await fs.readFile(path.join(process.cwd(), "templates/solved-paper-template.md"), "utf-8")
  const doc = parseSolvedPaperMarkdown(raw)
  const validation = validateSolvedPaperDocument(doc)
  assert.equal(validation.valid, true, validation.errors.join("; "))
  assert.equal(doc.sections.length, 3)
  assert.equal(doc.questions.length, 3)
  assert.equal(doc.questions[0].question.hi?.length ? true : false, true)
  assert.equal(doc.questions[0].explanation[0]?.formula?.includes("a_n"), true)
  assert.equal(doc.questions[1].images?.[0]?.url, "/images/pyq/sample-triangle.png")
  assert.equal(doc.questions[1].explanation[0]?.images?.[0]?.url, "https://aspirantbook.com/images/pyq/sample-angle-solution.png")
  assert.equal(doc.questions[2].isDeleted, true)
})

test("fixed Excel CSV template parses and validates cleanly", async () => {
  const raw = await fs.readFile(path.join(process.cwd(), "templates/solved-paper-import-template.csv"), "utf-8")
  const rows = parseCsvRows(raw)
  const doc = buildDocumentFromTabularRows(rows, {
    slug: "sample-csv-2026",
    exam: "bank",
    stage: "PRELIMS",
    year: 2026,
    title: "Sample Bank Prelims 2026",
    version: 1,
    sourceType: "OFFICIAL",
    answerKeyStatus: "PROVISIONAL",
  })
  const validation = validateSolvedPaperDocument(doc)
  assert.equal(validation.valid, true, validation.errors.join("; "))
  assert.equal(doc.questions.length, 2)
})

test("100-question SSC CGL Markdown sample parses, validates, projects, and lists with zero paper-specific code", () => {
  const md = build100QuestionSscMarkdown()
  const doc = parseSolvedPaperMarkdown(md)
  const validation = validateSolvedPaperDocument(doc)
  assert.equal(validation.valid, true, validation.errors.join("; "))
  assert.equal(doc.questions.length, 100)
  assert.equal(doc.sections.length, 4)
  assert.equal(doc.meta.exam, "ssc")
  assert.equal(doc.meta.shift, "Shift 1")
  assert.equal(doc.questions[50].images?.[0]?.url, "/images/pyq/ssc-q51.png")
  assert.equal(doc.questions[51].explanation[0]?.formula?.includes("a^2 + b^2 = c^2"), true)
  assert.equal(doc.questions[99].isDeleted, true)

  // Partial Hindi on Q1 only -> must publish English only (strict rule)
  assert.deepEqual(doc.meta.languages, ["en"])

  const enPayload = extractSingleLanguagePaper(doc, "en")
  assert.equal(enPayload.questions.length, 100)
  assert.equal(enPayload.questions[50].images?.[0]?.url, "/images/pyq/ssc-q51.png")

  const dbMeta: SolvedPaperMetaRecord = {
    slug: doc.meta.slug,
    exam: doc.meta.exam,
    stage: doc.meta.stage,
    year: doc.meta.year,
    title: doc.meta.title.en,
    shortTitle: doc.meta.shortTitle.en,
    description: null,
    languages: ["en"],
    questionCount: 100,
    sourceType: "MEMORY_BASED",
    answerKeyStatus: "PROVISIONAL",
    r2Key: `pyq-solved/${doc.meta.slug}/v1/en.json.gz`,
    r2KeyHi: null,
    r2PdfKey: null,
    contentVersion: 1,
    status: "PUBLISHED",
    updatedAt: new Date("2026-12-30T00:00:00Z"),
    fromFallback: false,
  }
  const merged = mergePyqPapersWithSolved([], {
    solvedEntries: [toSolvedPaperEntry(dbMeta)],
  })
  assert.equal(merged.length, 1)
  assert.equal(merged[0].solved?.href, "/pyqs/ssc-cgl-2026-tier-1-shift-1-solved")
  assert.equal(merged[0].solved?.questionCount, 100)
})

test("66th BPSC converter JSON schema shape (150 Qs, 5 options, Series A) validates cleanly", () => {
  const letters = ["A", "B", "C", "D", "E"] as const
  const doc = {
    schemaVersion: 1,
    meta: {
      slug: "66th-bpsc-prelims-solved",
      exam: "bpsc",
      examName: { en: "BPSC" },
      stage: "PRELIMS",
      year: 2020,
      examDate: "2020-12-27",
      setCode: "Series A",
      title: { en: "66th BPSC Prelims — Complete Solved Question Paper (150 Questions)" },
      shortTitle: { en: "66th BPSC Prelims (Series A)" },
      subtitle: { en: "Booklet Series A — 13/FF/CC/PT-2020 · Exam Date: 27 December 2020" },
      languages: ["en"],
      sourceType: "OFFICIAL",
      answerKeyStatus: "UNOFFICIAL",
      contentVersion: 1,
      status: "DRAFT",
    },
    sections: [{ code: "GS", title: { en: "General Studies" }, start: 1, end: 150, count: 150 }],
    passages: [],
    questions: Array.from({ length: 150 }, (_, idx) => {
      const n = idx + 1
      return {
        number: n,
        sectionCode: "GS",
        title: { en: `66th BPSC Q${n}` },
        question: { en: `Question stem ${n}` },
        options: letters.map((letter) => ({ letter, text: { en: `Option ${letter}` } })),
        correctAnswers: [letters[idx % 5]],
        isDeleted: false,
        isMultipleCorrect: false,
        explanation: [{ paragraphs: [{ en: `Explanation ${n}` }] }],
        optionNotes: [],
      }
    }),
  }

  const validation = validateSolvedPaperDocument(doc)
  assert.equal(validation.valid, true, validation.errors.join("; "))
  assert.equal(validation.stats.questionCount, 150)
})
