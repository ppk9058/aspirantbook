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

  it("exposes all subject/topic routes offline for build-time static generation", async () => {
    const { getStaticSubjectRouteParams } = await import("@/lib/pyqs/subject-index")
    const params = getStaticSubjectRouteParams("bpsc")
    assert.equal(params.subjects.length, 8)
    assert.equal(params.topics.length, 87)
    assert.ok(params.subjects.some((p) => p.examId === "bpsc" && p.subject === "general-science"))
    assert.ok(
      params.topics.some(
        (p) => p.subject === "general-science" && p.topic === "plants"
      )
    )
    const keys = new Set(params.topics.map((p) => `${p.examId}/${p.subject}/${p.topic}`))
    assert.equal(keys.size, params.topics.length, "Expected unique topic params")
  })

  it("coalesces concurrent cold index resolutions into one build/list query", async () => {
    const { clearExamSolvedIndexCache, getExamSolvedIndex } = await import(
      "@/lib/pyqs/subject-index"
    )
    const { prisma } = await import("@/lib/prisma")
    clearExamSolvedIndexCache("bpsc")

    const delegate = prisma.solvedPaper as any
    const originalFindMany = delegate.findMany
    const originalCount = delegate.count
    let findManyCalls = 0
    delegate.findMany = async (...args: any[]) => {
      findManyCalls += 1
      await new Promise((resolve) => setTimeout(resolve, 50))
      return originalFindMany.apply(delegate, args)
    }
    try {
      const results = await Promise.all(
        Array.from({ length: 12 }, () => getExamSolvedIndex("bpsc"))
      )
      assert.equal(findManyCalls, 1, "Concurrent cold calls must share one resolution")
      assert.ok(results[0])
      assert.ok(results.every((r) => r === results[0]), "All callers share one index instance")
      assert.equal(results[0]!.papers.length, 6)
    } finally {
      delegate.findMany = originalFindMany
      delegate.count = originalCount
      clearExamSolvedIndexCache("bpsc")
    }
  })

  it("never caches a partial index when one paper load fails, and recovers on next call", async () => {
    const { clearExamSolvedIndexCache, getExamSolvedIndex } = await import(
      "@/lib/pyqs/subject-index"
    )
    const { loadSolvedPaperForRender } = await import("@/lib/pyqs/solved-paper-loader")
    clearExamSolvedIndexCache("bpsc")

    const fakePublished = [
      {
        slug: "71st-bpsc-prelims-solved",
        exam: "bpsc",
        stage: "PRELIMS",
        year: 2025,
        title: "71st BPSC Prelims",
        shortTitle: "71st BPSC",
        description: null,
        languages: ["en"],
        questionCount: 150,
        sourceType: "OFFICIAL" as const,
        answerKeyStatus: "PROVISIONAL" as const,
        r2Key: null,
        r2KeyHi: null,
        r2PdfKey: null,
        contentVersion: 1,
        status: "PUBLISHED" as const,
        updatedAt: new Date("2026-01-01T00:00:00Z"),
        fromFallback: true,
      },
      {
        slug: "70th-bpsc-prelims-solved",
        exam: "bpsc",
        stage: "PRELIMS",
        year: 2024,
        title: "70th BPSC Prelims",
        shortTitle: "70th BPSC",
        description: null,
        languages: ["en"],
        questionCount: 150,
        sourceType: "OFFICIAL" as const,
        answerKeyStatus: "PROVISIONAL" as const,
        r2Key: null,
        r2KeyHi: null,
        r2PdfKey: null,
        contentVersion: 1,
        status: "PUBLISHED" as const,
        updatedAt: new Date("2026-01-01T00:00:00Z"),
        fromFallback: true,
      },
    ]

    let shouldFail70th = true
    await assert.rejects(
      () =>
        getExamSolvedIndex("bpsc", {
          listPublished: async () => fakePublished,
          loadPaper: async (args) => {
            if (shouldFail70th && args.slug === "70th-bpsc-prelims-solved") {
              throw new Error("Simulated R2 timeout")
            }
            return loadSolvedPaperForRender(args)
          },
        }),
      /Simulated R2 timeout/
    )

    shouldFail70th = false
    const recovered = await getExamSolvedIndex("bpsc", {
      listPublished: async () => fakePublished,
      loadPaper: loadSolvedPaperForRender,
    })
    assert.ok(recovered)
    assert.equal(recovered.papers.length, 2)
    assert.equal(recovered.totalQuestions, 300)
    clearExamSolvedIndexCache("bpsc")
  })

  it("preserves subject/topic/subTopic for both EN and HI extracted payloads", async () => {
    const { extractSingleLanguagePaper } = await import("@/lib/pyqs/solved-schema")
    const doc = {
      schemaVersion: 1 as const,
      meta: {
        slug: "bilingual-test",
        exam: "bpsc",
        stage: "PRELIMS",
        year: 2026,
        title: { en: "Test Paper", hi: "परीक्षा पत्र" },
        shortTitle: { en: "Test", hi: "परीक्षा" },
        languages: ["en", "hi"] as Array<"en" | "hi">,
        sourceType: "OFFICIAL" as const,
        answerKeyStatus: "FINAL" as const,
        contentVersion: 1,
        status: "PUBLISHED" as const,
      },
      sections: [{ code: "GS", title: { en: "GS", hi: "GS" }, start: 1, end: 1, count: 1 }],
      passages: [],
      questions: [
        {
          number: 1,
          sectionCode: "GS",
          title: { en: "Q1", hi: "प्र1" },
          question: { en: "Question?", hi: "प्रश्न?" },
          options: [
            { letter: "A" as const, text: { en: "A", hi: "ए" } },
            { letter: "B" as const, text: { en: "B", hi: "बी" } },
            { letter: "C" as const, text: { en: "C", hi: "सी" } },
            { letter: "D" as const, text: { en: "D", hi: "डी" } },
          ],
          correctAnswers: ["A" as const],
          isDeleted: false,
          isMultipleCorrect: false,
          explanation: [],
          optionNotes: [],
          subject: "Bihar Special",
          topic: "ancient and medieval",
          subTopic: "Magadha",
        },
      ],
    }
    const en = extractSingleLanguagePaper(doc, "en")
    const hi = extractSingleLanguagePaper(doc, "hi")
    assert.equal((en.questions[0] as any).subject, "Bihar Special")
    assert.equal((en.questions[0] as any).topic, "ancient and medieval")
    assert.equal((hi.questions[0] as any).subject, "Bihar Special")
    assert.equal((hi.questions[0] as any).topic, "ancient and medieval")
    assert.equal((hi.questions[0] as any).subTopic, "Magadha")
  })

  it("isolates category overrides across two queued papers, including remove and re-add", async () => {
    const { applyCategoryOverrides, updateQueuedItemOverride } = await import(
      "@/lib/pyqs/solved-category-overrides"
    )
    const initialQueue: Array<{
      id: string
      slug: string
      categoryOverrides: Record<string, { subject: string; topic: string; subTopic: string }>
    }> = [
      { id: "item-1", slug: "paper-a", categoryOverrides: { "1": { subject: "Polity", topic: "Parliament", subTopic: "" } } },
      { id: "item-2", slug: "paper-b", categoryOverrides: { "1": { subject: "Geography", topic: "India physical", subTopic: "" } } },
    ]

    // Edit paper-a Q1 and paper-b Q1 independently
    let queue = updateQueuedItemOverride(initialQueue, "item-1", 1, {
      subject: "Bihar Special",
      topic: "ancient and medieval",
      subTopic: "Magadha",
    })
    queue = updateQueuedItemOverride(queue, "item-2", 1, {
      subject: "Current Affairs",
      topic: "Current Affairs",
      subTopic: "Sports",
    })

    // Remove paper-a and re-add a fresh entry with same slug
    queue = queue.filter((q) => q.id !== "item-1")
    queue = [...queue, { id: "item-3", slug: "paper-a", categoryOverrides: {} }]

    const paperAOut = applyCategoryOverrides(
      [{ number: 1, subject: "Uncategorised", topic: "Uncategorised" } as { number: number; subject?: string; topic?: string; subTopic?: string }],
      queue.find((q) => q.id === "item-3")!.categoryOverrides
    )
    const paperBOut = applyCategoryOverrides(
      [{ number: 1, subject: "Geography", topic: "India physical" } as { number: number; subject?: string; topic?: string; subTopic?: string }],
      queue.find((q) => q.id === "item-2")!.categoryOverrides
    )

    // Re-added paper-a has clean overrides (does NOT inherit removed item-1 or paper-b overrides)
    assert.equal(paperAOut[0].subject, "Uncategorised")
    // paper-b retained its own exact overrides untouched
    assert.equal(paperBOut[0].subject, "Current Affairs")
    assert.equal(paperBOut[0].topic, "Current Affairs")
    assert.equal(paperBOut[0].subTopic, "Sports")
  })
})
