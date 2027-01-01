import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { parseCsvRows, buildDocumentFromTabularRows } from "../../lib/pyqs/solved-csv"
import { validateSolvedPaperDocument } from "../../lib/pyqs/solved-schema"

describe("solved-csv parser and document builder", () => {
  it("parses RFC-4180 CSV with UTF-8 BOM, quoted commas, and escaped quotes", () => {
    const csv = [
      "\uFEFFnumber,sectionCode,sectionTitleEn,titleEn,questionEn,optionAEn,optionBEn,optionCEn,optionDEn,correctAnswers,explanationEn",
      '1,GS,"General Studies, Part I",Capital Question,"What is the capital of ""Bihar""?",Patna,Gaya,Muzaffarpur,Bhagalpur,A,"Patna is the capital, located on the Ganges."',
    ].join("\r\n")

    const rows = parseCsvRows(csv)
    assert.equal(rows.length, 1)
    assert.equal(rows[0].sectionTitleEn, "General Studies, Part I")
    assert.equal(rows[0].questionEn, 'What is the capital of "Bihar"?')
    assert.equal(rows[0].explanationEn, "Patna is the capital, located on the Ganges.")
  })

  it("builds a schema-valid document supporting deleted questions and bilingual Hindi rows", () => {
    const csv = [
      "number,sectionCode,sectionTitleEn,sectionTitleHi,titleEn,titleHi,questionEn,questionHi,optionAEn,optionAHi,optionBEn,optionBHi,optionCEn,optionCHi,optionDEn,optionDHi,correctAnswers,isDeleted,explanationEn,explanationHi",
      '1,GS,General Studies,सामान्य अध्ययन,Article 324,अनुच्छेद 324,Election Commission article?,निर्वाचन आयोग अनुच्छेद?,280,280,315,315,324,324,356,356,C,false,Deals with elections.,चुनाव से संबंधित।',
      '2,GS,General Studies,सामान्य अध्ययन,Dropped Q,हटाया गया प्रश्न,Cancelled question?,रद्द प्रश्न?,A,A,B,B,C,C,D,D,DELETED,true,Dropped by commission.,आयोग द्वारा हटाया गया।',
    ].join("\n")

    const rows = parseCsvRows(csv)
    const doc = buildDocumentFromTabularRows(rows, {
      slug: "csv-test-paper-2026-solved",
      exam: "bpsc",
      stage: "PRELIMS",
      year: 2026,
      title: "CSV Test Paper 2026",
      version: 1,
      sourceType: "OFFICIAL",
      answerKeyStatus: "PROVISIONAL",
    })

    const validation = validateSolvedPaperDocument(doc)
    assert.equal(validation.valid, true, `Expected valid doc, got errors: ${validation.errors.join("; ")}`)
    assert.equal(doc.questions.length, 2)
    assert.equal(doc.questions[0].correctAnswers[0], "C")
    assert.equal(doc.questions[1].isDeleted, true)
    assert.deepEqual(doc.meta.languages, ["en", "hi"])
  })

  it("returns empty array when CSV has only headers", () => {
    const rows = parseCsvRows("number,questionEn,optionAEn\n")
    assert.equal(rows.length, 0)
  })
})
