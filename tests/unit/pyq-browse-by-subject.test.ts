import assert from "node:assert/strict"
import { describe, it } from "node:test"
import bpscClassifications from "@/lib/pyqs/taxonomy/classifications/bpsc.json"
import { buildDocumentFromTabularRows, parseCsvRows } from "@/lib/pyqs/solved-csv"
import { parseSolvedPaperMarkdown } from "@/lib/pyqs/solved-markdown"
import { getExamTaxonomy, validateQuestionTaxonomy } from "@/lib/pyqs/taxonomy"

describe("PYQ Browse by Subject taxonomy & templates", () => {
  it("loads BPSC taxonomy with subTopic chips only for Current Affairs and Maths & Reasoning", () => {
    const tax = getExamTaxonomy("bpsc")
    assert.ok(tax, "BPSC taxonomy should exist")
    const subTopicSubjects = tax.subjects
      .filter((s) => s.chipField === "subTopic")
      .map((s) => s.name)
      .sort()
    assert.deepEqual(subTopicSubjects, ["Current Affairs", "Maths & Reasoning"])
  })

  it("classifies all 900 BPSC questions with zero Uncategorised and zero unknown topics", () => {
    const data = bpscClassifications as Record<
      string,
      Record<string, { subject: string; topic: string; subTopic?: string }>
    >
    let count = 0
    for (const [slug, qMap] of Object.entries(data)) {
      for (const [qNum, entry] of Object.entries(qMap)) {
        count += 1
        assert.notEqual(
          entry.subject.toLowerCase(),
          "uncategorised",
          `${slug} Q${qNum} should be categorised`
        )
        const res = validateQuestionTaxonomy("bpsc", entry)
        assert.equal(
          res.valid,
          true,
          `${slug} Q${qNum} invalid taxonomy: ${res.message}`
        )
      }
    }
    assert.equal(count, 900)
  })

  it("preserves explicit user taxonomy fixes", () => {
    const data = bpscClassifications as Record<
      string,
      Record<string, { subject: string; topic: string }>
    >
    const assertPair = (slug: string, q: string, subject: string, topic: string) => {
      assert.equal(data[slug][q].subject, subject, `${slug} Q${q} subject`)
      assert.equal(data[slug][q].topic, topic, `${slug} Q${q} topic`)
    }
    assertPair("66th-bpsc-prelims-solved", "78", "Bihar Special", "ancient and medieval")
    assertPair("68th-bpsc-prelims-solved", "87", "Bihar Special", "ancient and medieval")
    assertPair("69th-bpsc-prelims-solved", "74", "Bihar Special", "ancient and medieval")
    assertPair("71st-bpsc-prelims-solved", "95", "Economy & Environment", "agriculture and land reforms")
    assertPair("71st-bpsc-prelims-solved", "39", "Polity", "constitutional and statutory bodies")
    assertPair("67th-bpsc-prelims-solved", "11", "Polity", "constitutional and statutory bodies")
    assertPair("71st-bpsc-prelims-solved", "118", "History & Culture", "newspapers, books, freedom fighters")
    assertPair("68th-bpsc-prelims-solved", "44", "Polity", "Fundamental Rights and DPSP")
    assertPair("69th-bpsc-prelims-solved", "57", "Polity", "Fundamental Rights and DPSP")
    assertPair("69th-bpsc-prelims-solved", "104", "Polity", "Fundamental Rights and DPSP")
    assertPair("68th-bpsc-prelims-solved", "139", "Economy & Environment", "biodiversity and conservation")
    assertPair("68th-bpsc-prelims-solved", "144", "Economy & Environment", "biodiversity and conservation")
    assertPair("69th-bpsc-prelims-solved", "87", "Economy & Environment", "biodiversity and conservation")
    assertPair("69th-bpsc-prelims-solved", "93", "Economy & Environment", "biodiversity and conservation")
  })

  it("flags unknown subjects and topics in validateQuestionTaxonomy while allowing Uncategorised", () => {
    assert.equal(validateQuestionTaxonomy("bpsc", { subject: "Uncategorised" }).valid, true)
    assert.equal(validateQuestionTaxonomy("bpsc", {}).valid, true)
    const badSubj = validateQuestionTaxonomy("bpsc", { subject: "Astrology" })
    assert.equal(badSubj.valid, false)
    assert.equal(badSubj.unknownSubject, true)
    const badTopic = validateQuestionTaxonomy("bpsc", { subject: "Polity", topic: "Magic Laws" })
    assert.equal(badTopic.valid, false)
    assert.equal(badTopic.unknownTopic, true)
  })

  it("parses Subject/Topic/Sub-topic from CSV and Markdown templates", () => {
    const csv = [
      "number,sectionCode,sectionTitleEn,subject,topic,subTopic,titleEn,questionEn,optionAEn,optionBEn,optionCEn,optionDEn,correctAnswers,explanationEn",
      '1,GS,General Studies,Current Affairs,Current Affairs,Sports,Sample Q,Who won?,A1,B1,C1,D1,A,Because.',
    ].join("\n")
    const docCsv = buildDocumentFromTabularRows(parseCsvRows(csv), {
      slug: "sample-csv",
      exam: "bpsc",
      stage: "PRELIMS",
      year: 2025,
      title: "Sample CSV",
      version: 1,
      sourceType: "OFFICIAL",
      answerKeyStatus: "FINAL",
    })
    assert.equal(docCsv.questions[0].subject, "Current Affairs")
    assert.equal(docCsv.questions[0].topic, "Current Affairs")
    assert.equal(docCsv.questions[0].subTopic, "Sports")

    const md = [
      "Q1. Which Article covers the Election Commission?",
      "Subject: Polity",
      "Topic: constitutional and statutory bodies",
      "Sub-topic: Elections",
      "(A) 280",
      "(B) 315",
      "(C) 324",
      "(D) 356",
      "Answer: (C) 324",
      "Explanation: Article 324.",
    ].join("\n")
    const parsed = parseSolvedPaperMarkdown(md, {
      slug: "sample-md",
      exam: "bpsc",
      stage: "PRELIMS",
      year: 2025,
      title: "Sample MD",
    })
    assert.equal(parsed.parseErrors.length, 0)
    assert.equal(parsed.document?.questions[0].subject, "Polity")
    assert.equal(parsed.document?.questions[0].topic, "constitutional and statutory bodies")
    assert.equal(parsed.document?.questions[0].subTopic, "Elections")
    assert.equal(
      parsed.document?.questions[0].question.en.includes("Subject:"),
      false,
      "Taxonomy lines should not leak into question stem"
    )
  })
})
