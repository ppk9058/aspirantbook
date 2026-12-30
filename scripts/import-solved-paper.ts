/**
 * Importer / validator for ready solved PYQ papers (JSON or Excel-compatible UTF-8 CSV).
 * Also supports .xlsx if the optional `xlsx` package is installed.
 *
 * Usage:
 *   npx tsx scripts/import-solved-paper.ts --input ./paper.json
 *   npx tsx scripts/import-solved-paper.ts --input ./templates/solved-paper-import-template.csv --slug sample-exam-2025 --exam bpsc --stage PRELIMS --year 2025 --title "Sample Exam 2025"
 *   npx tsx scripts/import-solved-paper.ts --input ./paper.json --out /tmp/r2-solved
 *
 * CSV limitations (use JSON instead for papers that contain these fields):
 *   - Multi-block explanations (`explanation[]` with headings/bullets/numbered/flowSteps/tables/images)
 *   - `listMatch` (List-I / List-II matching tables)
 *   - `statements[]` (Statement I / II / III prompts)
 *   - `optionNotes[]` (per-option labels and verdicts) & `optionAnalysisHeading`
 *   - `relatedFactsSections[]`, `callouts[]`, `diagram` (inline SVG/markup), `probableMcq`
 *   - `passages[]` (shared passages with tables/images) & `highPriorityRevision[]`
 *   - Question/meta-level `tables[]` & `images[]`
 *
 * Safety: NEVER writes to R2 or Neon. To upload/publish a validated JSON document,
 * use the single guarded publisher: `npx tsx scripts/publish-solved-paper.ts --input ./paper.json`.
 * Never invents or auto-translates missing Hindi content; flags it as a warning.
 */
import fs from "node:fs/promises"
import path from "node:path"
import { gzipSync } from "node:zlib"
import {
  buildVersionedSolvedPaperKey,
  extractSingleLanguagePaper,
  validateSolvedPaperDocument,
  type SolvedPaperDocument,
  type SolvedQuestionUnified,
  type UnifiedOptionLetter,
} from "../lib/pyqs/solved-schema"

function parseArgs(argv: string[]) {
  const get = (flag: string) => {
    const idx = argv.indexOf(flag)
    return idx >= 0 ? argv[idx + 1] : undefined
  }
  return {
    input: get("--input"),
    outDir: get("--out"),
    upload: argv.includes("--upload"),
    slug: get("--slug"),
    exam: get("--exam"),
    stage: get("--stage"),
    year: get("--year") ? Number(get("--year")) : undefined,
    title: get("--title"),
    version: get("--version") ? Number(get("--version")) : 1,
    sourceType: (get("--source-type") === "MEMORY_BASED" ? "MEMORY_BASED" : "OFFICIAL") as
      | "OFFICIAL"
      | "MEMORY_BASED",
    answerKeyStatus: (get("--answer-key-status") || "PROVISIONAL") as
      | "FINAL"
      | "PROVISIONAL"
      | "UNOFFICIAL"
      | "PENDING",
  }
}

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

export function buildDocumentFromTabularRows(
  rows: Record<string, string>[],
  metaArgs: {
    slug: string
    exam: string
    stage: string
    year: number
    title: string
    version: number
    sourceType: "OFFICIAL" | "MEMORY_BASED"
    answerKeyStatus: "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
  }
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

    const isDeleted = String(r.isDeleted || "").toLowerCase() === "true" || String(r.correctAnswers || "").toUpperCase() === "DELETED"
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
    })
  }

  return {
    schemaVersion: 1,
    meta: {
      slug: metaArgs.slug,
      exam: metaArgs.exam.toLowerCase(),
      stage: metaArgs.stage.toUpperCase(),
      year: metaArgs.year,
      title: { en: metaArgs.title },
      shortTitle: { en: metaArgs.title },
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

async function readInputDocument(args: ReturnType<typeof parseArgs>): Promise<unknown> {
  if (!args.input) {
    throw new Error("Missing --input <path-to-json-or-csv-or-xlsx>")
  }
  const ext = path.extname(args.input).toLowerCase()
  if (ext === ".json") {
    const raw = await fs.readFile(args.input, "utf-8")
    return JSON.parse(raw)
  }
  if (ext === ".csv") {
    const raw = await fs.readFile(args.input, "utf-8")
    const rows = parseCsvRows(raw)
    if (!args.slug || !args.exam || !args.stage || !args.year || !args.title) {
      throw new Error("CSV import requires --slug, --exam, --stage, --year, and --title")
    }
    return buildDocumentFromTabularRows(rows, {
      slug: args.slug,
      exam: args.exam,
      stage: args.stage,
      year: args.year,
      title: args.title,
      version: args.version,
      sourceType: args.sourceType,
      answerKeyStatus: args.answerKeyStatus,
    })
  }
  if (ext === ".xlsx" || ext === ".xls") {
    throw new Error(
      "Direct .xlsx parsing requires the optional 'xlsx' package (not installed to avoid unapproved package.json changes). " +
        "Either save your Excel sheet as 'CSV UTF-8 (Comma delimited) (*.csv)' and re-run with --input <file>.csv, " +
        "or ask to install 'xlsx'."
    )
  }
  throw new Error(`Unsupported input extension: ${ext} (expected .json or .csv)`)
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const rawDoc = await readInputDocument(args)
  const validation = validateSolvedPaperDocument(rawDoc)

  console.log("=== VALIDATION REPORT ===")
  console.log(`Valid: ${validation.valid ? "YES" : "NO"}`)
  console.log(`Questions: ${validation.stats.questionCount} | Deleted: ${validation.stats.deletedCount} | Multiple-correct: ${validation.stats.multipleCorrectCount}`)
  console.log(`Option counts: ${JSON.stringify(validation.stats.optionCounts)}`)
  console.log(`Complete Hindi: ${validation.stats.hasCompleteHindi ? "YES" : "NO"}`)

  if (validation.warnings.length > 0) {
    console.log("\nWarnings:")
    for (const w of validation.warnings) console.log(`  - ${w}`)
  }

  if (!validation.valid) {
    console.error("\nErrors (import aborted):")
    for (const e of validation.errors) console.error(`  - ${e}`)
    process.exit(1)
  }

  const doc = rawDoc as SolvedPaperDocument
  const langs: ("en" | "hi")[] = validation.stats.hasCompleteHindi ? ["en", "hi"] : ["en"]
  console.log(`Effective publish languages: [${langs.join(", ")}]${langs.includes("hi") ? "" : " (English only; no Hindi R2 object, no r2KeyHi)"}`)

  if (args.upload) {
    throw new Error(
      "Direct --upload was moved out of import-solved-paper.ts. " +
        "Use the single guarded publisher: npx tsx scripts/publish-solved-paper.ts --input <file.json> [--apply]"
    )
  }

  for (const lang of langs) {
    const projected = extractSingleLanguagePaper(doc, lang)
    const rawBuf = Buffer.from(JSON.stringify(projected), "utf-8")
    const gzBuf = gzipSync(rawBuf, { level: 9 })
    const key = buildVersionedSolvedPaperKey(doc.meta.slug, doc.meta.contentVersion, lang)
    const ratio = ((1 - gzBuf.byteLength / rawBuf.byteLength) * 100).toFixed(1)
    console.log(`\n[${lang.toUpperCase()}] raw=${(rawBuf.byteLength / 1024).toFixed(1)} KB -> gzip=${(gzBuf.byteLength / 1024).toFixed(1)} KB (-${ratio}%) -> ${key}`)

    if (args.outDir) {
      const target = path.join(args.outDir, key)
      await fs.mkdir(path.dirname(target), { recursive: true })
      await fs.writeFile(target, gzBuf)
      console.log(`  saved locally: ${target}`)
    }
  }

  console.log("\nDry-run complete. No files uploaded to R2 and no Neon rows modified. Use scripts/publish-solved-paper.ts to publish.")
}

// Only execute CLI when invoked directly (so unit tests can import helpers cleanly).
if (process.argv[1] && path.basename(process.argv[1]).startsWith("import-solved-paper")) {
  main().catch((err) => {
    console.error("import-solved-paper failed:", err)
    process.exit(1)
  })
}
