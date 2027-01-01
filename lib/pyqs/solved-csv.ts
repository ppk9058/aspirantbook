import type {
  SolvedPaperDocument,
  SolvedQuestionUnified,
  UnifiedOptionLetter,
} from "./solved-schema"

/** RFC-4180 compliant CSV parser (handles quoted commas, escaped quotes, newlines, UTF-8 BOM). */
export function parseCsvRows(rawCsv: string): Record<string, string>[] {
  const text = rawCsv.replace(/^\uFEFF/, "")
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const next = text[i + 1]
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ",") {
      row.push(field)
      field = ""
    } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
      if (ch === "\r") i++
      row.push(field)
      if (row.some((c) => c.trim().length > 0)) rows.push(row)
      row = []
      field = ""
    } else if (ch === "\r") {
      row.push(field)
      if (row.some((c) => c.trim().length > 0)) rows.push(row)
      row = []
      field = ""
    } else {
      field += ch
    }
  }
  row.push(field)
  if (row.some((c) => c.trim().length > 0)) rows.push(row)

  if (rows.length < 2) return []
  const headers = rows[0].map((h) => h.trim())
  return rows.slice(1).map((cols) => {
    const obj: Record<string, string> = {}
    headers.forEach((h, idx) => {
      obj[h] = (cols[idx] ?? "").trim()
    })
    return obj
  })
}

export interface TabularSolvedMetaArgs {
  slug: string
  exam: string
  stage: string
  year: number
  title: string
  shortTitle?: string
  shift?: string
  version: number
  sourceType: "OFFICIAL" | "MEMORY_BASED"
  answerKeyStatus: "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
}

export function buildDocumentFromTabularRows(
  rows: Record<string, string>[],
  metaArgs: TabularSolvedMetaArgs
): SolvedPaperDocument {
  const sectionMap = new Map<
    string,
    { code: string; title: { en: string; hi?: string }; start: number; end: number; count: number }
  >()
  const questions: SolvedQuestionUnified[] = []
  let anyCompleteHindi = false

  for (const r of rows) {
    const num = Number(r.number)
    const sectionCode = r.sectionCode || "A"
    const sectionTitleEn = r.sectionTitleEn || `Section ${sectionCode}`
    const sectionTitleHi = r.sectionTitleHi || undefined

    if (!sectionMap.has(sectionCode)) {
      sectionMap.set(sectionCode, {
        code: sectionCode,
        title: { en: sectionTitleEn, ...(sectionTitleHi ? { hi: sectionTitleHi } : {}) },
        start: num,
        end: num,
        count: 0,
      })
    }
    const sec = sectionMap.get(sectionCode)!
    sec.start = Math.min(sec.start, num)
    sec.end = Math.max(sec.end, num)
    sec.count += 1

    const options: SolvedQuestionUnified["options"] = []
    for (const letter of ["A", "B", "C", "D", "E"] as UnifiedOptionLetter[]) {
      const enVal = r[`option${letter}En`]
      const hiVal = r[`option${letter}Hi`]
      if (enVal) {
        options.push({
          letter,
          text: { en: enVal, ...(hiVal ? { hi: hiVal } : {}) },
        })
      }
    }

    const isDeleted =
      String(r.isDeleted || "").toLowerCase() === "true" ||
      String(r.correctAnswers || "").toUpperCase() === "DELETED"
    const correctAnswers = isDeleted
      ? []
      : String(r.correctAnswers || "")
          .split(/[\s,|;]+/)
          .map((s) => s.trim().toUpperCase())
          .filter((s): s is UnifiedOptionLetter => ["A", "B", "C", "D", "E"].includes(s))

    const explanationEn = r.explanationEn || ""
    const explanationHi = r.explanationHi || undefined
    const rowHasFullHi =
      Boolean(r.questionHi && r.titleHi) &&
      options.every((o) => Boolean(o.text.hi)) &&
      (!r.correctAnswerDisplayEn || Boolean(r.correctAnswerDisplayHi)) &&
      (!explanationEn || Boolean(explanationHi)) &&
      (!r.cautionNoteEn || Boolean(r.cautionNoteHi)) &&
      (!r.quickRevTopicEn || Boolean(r.quickRevTopicHi)) &&
      (!r.quickRevNoteEn || Boolean(r.quickRevNoteHi))
    if (rowHasFullHi) {
      anyCompleteHindi = true
    }

    const hasCaution = r.hasCaution ? String(r.hasCaution).toLowerCase() === "true" : undefined

    questions.push({
      number: num,
      sectionCode,
      ...(r.sectionEn ? { section: { en: r.sectionEn, ...(r.sectionHi ? { hi: r.sectionHi } : {}) } } : {}),
      ...(r.passageId ? { passageId: r.passageId } : {}),
      title: { en: r.titleEn || `Question ${num}`, ...(r.titleHi ? { hi: r.titleHi } : {}) },
      question: { en: r.questionEn || "", ...(r.questionHi ? { hi: r.questionHi } : {}) },
      options,
      correctAnswers,
      ...(r.correctAnswerDisplayEn
        ? {
            correctAnswerDisplay: {
              en: r.correctAnswerDisplayEn,
              ...(r.correctAnswerDisplayHi ? { hi: r.correctAnswerDisplayHi } : {}),
            },
          }
        : {}),
      isDeleted,
      isMultipleCorrect: correctAnswers.length > 1,
      ...(hasCaution !== undefined ? { hasCaution } : {}),
      ...(r.marks ? { marks: Number(r.marks) } : {}),
      ...(r.negativeMarks ? { negativeMarks: Number(r.negativeMarks) } : {}),
      explanation: explanationEn
        ? [
            {
              heading: { en: "Explanation", hi: "व्याख्या" },
              paragraphs: [{ en: explanationEn, ...(explanationHi ? { hi: explanationHi } : {}) }],
            },
          ]
        : [],
      optionNotes: [],
      ...(r.cautionNoteEn
        ? { cautionNote: { en: r.cautionNoteEn, ...(r.cautionNoteHi ? { hi: r.cautionNoteHi } : {}) } }
        : {}),
      ...(r.quickRevTopicEn
        ? { quickRevTopic: { en: r.quickRevTopicEn, ...(r.quickRevTopicHi ? { hi: r.quickRevTopicHi } : {}) } }
        : {}),
      ...(r.quickRevNoteEn
        ? { quickRevNote: { en: r.quickRevNoteEn, ...(r.quickRevNoteHi ? { hi: r.quickRevNoteHi } : {}) } }
        : {}),
      ...(r.subject || r.Subject ? { subject: (r.subject || r.Subject).trim() } : {}),
      ...(r.topic || r.Topic ? { topic: (r.topic || r.Topic).trim() } : {}),
      ...(r.subTopic || r["Sub-topic"] || r.sub_topic
        ? { subTopic: (r.subTopic || r["Sub-topic"] || r.sub_topic).trim() }
        : {}),
    })
  }

  return {
    schemaVersion: 1,
    meta: {
      slug: metaArgs.slug,
      exam: metaArgs.exam.toLowerCase(),
      examName: { en: metaArgs.exam.toUpperCase() },
      stage: metaArgs.stage.toUpperCase(),
      year: metaArgs.year,
      ...(metaArgs.shift ? { shift: metaArgs.shift } : {}),
      title: { en: metaArgs.title },
      shortTitle: { en: metaArgs.shortTitle || metaArgs.title },
      languages: anyCompleteHindi ? ["en", "hi"] : ["en"],
      sourceType: metaArgs.sourceType,
      answerKeyStatus: metaArgs.answerKeyStatus,
      contentVersion: metaArgs.version,
      status: "DRAFT",
    },
    sections: Array.from(sectionMap.values()),
    passages: [],
    questions,
  }
}
