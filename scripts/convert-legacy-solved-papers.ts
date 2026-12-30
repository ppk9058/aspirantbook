/**
 * Repeatable converter from legacy `data/pyq-solved/bpsc-*.ts` modules into
 * unified lossless `SolvedPaperDocument` JSON files written OUTSIDE git.
 *
 * Includes:
 *   - Self-contained diagram markup rendered via react-dom/server so diagrams
 *     never break after legacy TSX/data files are retired.
 *   - Recursive deep comparison of every field across all 750 questions.
 *   - Refuses to write inside the repository directory.
 *
 * Usage:
 *   npx tsx scripts/convert-legacy-solved-papers.ts --out /tmp/solved-papers-json
 */
import * as React from "react"
import fs from "node:fs/promises"
import path from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { loadLocalSolvedPaperPayload } from "../lib/pyqs/solved-paper-loader"
import {
  extractSingleLanguagePaper,
  validateSolvedPaperDocument,
  type SolvedContentBlock,
  type SolvedPaperDocument,
  type SolvedQuestionUnified,
  type UnifiedOptionLetter,
} from "../lib/pyqs/solved-schema"
import { SolvedPaperDiagram } from "../components/pyqs/solved/SolvedPaperDiagram"
import type { SolvedContentSection, SolvedQuestion, SolvedTable } from "../data/pyq-solved/types"

// Ensure classic JSX transform in tsx sees React for SolvedPaperDiagram.
;(globalThis as unknown as { React: typeof React }).React = React

const SLUGS = [
  "67th-bpsc-prelims-solved",
  "68th-bpsc-prelims-solved",
  "69th-bpsc-prelims-solved",
  "70th-bpsc-prelims-solved",
  "71st-bpsc-prelims-solved",
]

const loc = (s: string) => ({ en: s })
const mapTable = (t: SolvedTable) => ({
  ...(t.caption ? { caption: loc(t.caption) } : {}),
  headers: t.headers.map(loc),
  rows: t.rows.map((r) => r.map(loc)),
})
const mapBlock = (s: SolvedContentSection): SolvedContentBlock => ({
  ...(s.heading ? { heading: loc(s.heading) } : {}),
  ...(s.paragraphs ? { paragraphs: s.paragraphs.map(loc) } : {}),
  ...(s.bullets ? { bullets: s.bullets.map(loc) } : {}),
  ...(s.numbered ? { numbered: s.numbered.map(loc) } : {}),
  ...(s.formula ? { formula: s.formula } : {}),
  ...(s.flowSteps ? { flowSteps: s.flowSteps.map(loc) } : {}),
  ...(s.tables ? { tables: s.tables.map(mapTable) } : {}),
})

function convertQuestion(q: SolvedQuestion): SolvedQuestionUnified {
  const isDeleted = Boolean(q.isDeleted) || q.correctAnswer === "DELETED"
  const correctAnswers: UnifiedOptionLetter[] = isDeleted
    ? []
    : ([q.correctAnswer].filter((a): a is UnifiedOptionLetter =>
        ["A", "B", "C", "D", "E"].includes(a)
      ))

  const diagram = q.diagram
    ? {
        type: q.diagram.type,
        title: loc(q.diagram.title),
        ...(q.diagram.caption ? { caption: loc(q.diagram.caption) } : {}),
        markup: renderToStaticMarkup(
          React.createElement(SolvedPaperDiagram, {
            type: q.diagram.type,
            title: q.diagram.title,
            caption: q.diagram.caption,
          })
        ),
      }
    : undefined

  return {
    number: q.number,
    sectionCode: q.sectionCode,
    section: loc(q.section),
    title: loc(q.title),
    question: loc(q.questionText),
    ...(q.statements ? { statements: q.statements.map(loc) } : {}),
    ...(q.listMatch
      ? {
          listMatch: {
            list1Title: loc(q.listMatch.list1Title),
            list1Items: q.listMatch.list1Items.map(loc),
            list2Title: loc(q.listMatch.list2Title),
            list2Items: q.listMatch.list2Items.map(loc),
            ...(q.listMatch.promptAfter ? { promptAfter: loc(q.listMatch.promptAfter) } : {}),
          },
        }
      : {}),
    options: q.options.map((o) => ({ letter: o.letter as UnifiedOptionLetter, text: loc(o.text) })),
    correctAnswers,
    ...(q.correctAnswerDisplay ? { correctAnswerDisplay: loc(q.correctAnswerDisplay) } : {}),
    isDeleted,
    isMultipleCorrect: false,
    ...(q.hasCaution !== undefined ? { hasCaution: q.hasCaution } : {}),
    ...(q.cautionNote ? { cautionNote: loc(q.cautionNote) } : {}),
    explanation: q.conceptSections.map(mapBlock),
    optionNotes: q.optionAnalysis.map((n) => ({
      letter: n.letter,
      ...(n.label ? { label: loc(n.label) } : {}),
      verdict: n.verdict,
      text: loc(n.text),
    })),
    ...(q.optionAnalysisHeading ? { optionAnalysisHeading: loc(q.optionAnalysisHeading) } : {}),
    ...(q.relatedFactsSections ? { relatedFactsSections: q.relatedFactsSections.map(mapBlock) } : {}),
    ...(q.callouts ? { callouts: q.callouts.map((c) => ({ type: c.type, text: loc(c.text) })) } : {}),
    ...(diagram ? { diagram } : {}),
    ...(q.probableMcq
      ? {
          probableMcq: {
            question: loc(q.probableMcq.question),
            options: q.probableMcq.options.map((o) => ({
              letter: o.letter as UnifiedOptionLetter,
              text: loc(o.text),
            })),
            correctLetter: q.probableMcq.correctLetter as UnifiedOptionLetter,
            explanation: loc(q.probableMcq.explanation),
          },
        }
      : {}),
    ...(q.quickRevTopic ? { quickRevTopic: loc(q.quickRevTopic) } : {}),
    ...(q.quickRevNote ? { quickRevNote: loc(q.quickRevNote) } : {}),
  }
}

function deepDiff(a: any, b: any, p = "$", diffs: string[] = []): string[] {
  if (a === b) return diffs
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    diffs.push(`${p}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`)
    return diffs
  }
  if (Array.isArray(a) !== Array.isArray(b)) {
    diffs.push(`${p}: array mismatch`)
    return diffs
  }
  if (Array.isArray(a)) {
    if (a.length !== b.length) diffs.push(`${p}.length: ${a.length} !== ${b.length}`)
    const max = Math.min(a.length, b.length)
    for (let i = 0; i < max; i++) deepDiff(a[i], b[i], `${p}[${i}]`, diffs)
    return diffs
  }
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const k of keys) {
    if (a[k] === undefined && b[k] === undefined) continue
    if (!(k in a)) diffs.push(`${p}.${k}: EXTRA`)
    else if (!(k in b)) diffs.push(`${p}.${k}: MISSING`)
    else deepDiff(a[k], b[k], `${p}.${k}`, diffs)
  }
  return diffs
}

async function main() {
  const outIdx = process.argv.indexOf("--out")
  const outDir = path.resolve(outIdx >= 0 && process.argv[outIdx + 1] ? process.argv[outIdx + 1] : "/tmp/solved-papers-json")
  const repoRoot = path.resolve(process.cwd())
  if (outDir === repoRoot || outDir.startsWith(repoRoot + path.sep)) {
    throw new Error(`Refusing to write converted JSON inside git repo (${outDir}). Use an outside path like /tmp/solved-papers-json.`)
  }
  await fs.mkdir(outDir, { recursive: true })

  let totalQuestions = 0
  let totalDiagrams = 0
  let totalDiffs = 0

  for (const slug of SLUGS) {
    const legacy = await loadLocalSolvedPaperPayload(slug)
    if (!legacy) throw new Error(`Legacy paper not found: ${slug}`)

    const doc: SolvedPaperDocument = {
      schemaVersion: 1,
      meta: {
        slug: legacy.meta.slug,
        exam: "bpsc",
        examName: loc(legacy.meta.examName),
        stage: legacy.meta.stage.toUpperCase(),
        year: legacy.meta.year,
        title: loc(legacy.meta.title),
        shortTitle: loc(legacy.meta.shortTitle),
        subtitle: loc(legacy.meta.subtitle),
        languages: ["en"],
        sourceType: "OFFICIAL",
        answerKeyStatus: slug.startsWith("69th") ? "FINAL" : "PROVISIONAL",
        contentVersion: 1,
        status: "DRAFT",
        totalTargetQuestions: legacy.meta.totalTargetQuestions,
        batchesLoaded: legacy.meta.batchesLoaded,
        lastUpdated: legacy.meta.lastUpdated,
        footnotes: legacy.meta.quickRevFootnotes.map(loc),
      },
      sections: legacy.sections.map((s) => ({
        code: s.code,
        title: loc(s.title),
        start: s.start,
        end: s.end,
        count: s.count,
      })),
      passages: [],
      ...(legacy.highPriorityRevision
        ? {
            highPriorityRevision: legacy.highPriorityRevision.map((g) => ({
              group: loc(g.group),
              items: g.items.map((it) => ({ q: loc(it.q), a: loc(it.a) })),
            })),
          }
        : {}),
      questions: legacy.questions.map(convertQuestion),
    }

    const validation = validateSolvedPaperDocument(doc)
    if (!validation.valid) {
      throw new Error(`${slug} validation failed:\n- ${validation.errors.join("\n- ")}`)
    }

    const projected = extractSingleLanguagePaper(doc, "en")
    const diffs: string[] = []
    deepDiff(legacy.meta, {
      slug: projected.meta.slug,
      title: projected.meta.title,
      shortTitle: projected.meta.shortTitle,
      subtitle: projected.meta.subtitle,
      examName: projected.meta.examName,
      year: projected.meta.year,
      stage: legacy.meta.stage,
      totalTargetQuestions: projected.meta.totalTargetQuestions,
      batchesLoaded: projected.meta.batchesLoaded,
      lastUpdated: projected.meta.lastUpdated,
      quickRevFootnotes: projected.meta.footnotes,
    }, `${slug}.meta`, diffs)
    deepDiff(legacy.sections, projected.sections, `${slug}.sections`, diffs)
    deepDiff(legacy.highPriorityRevision, projected.highPriorityRevision, `${slug}.highPriorityRevision`, diffs)

    let diagrams = 0
    for (let i = 0; i < legacy.questions.length; i++) {
      const o = legacy.questions[i]
      const p = projected.questions[i]
      if (p.diagram) {
        diagrams += 1
        if (!p.diagram.markup || !p.diagram.markup.includes("<figure")) {
          diffs.push(`${slug}.Q${o.number}.diagram.markup missing <figure>`)
        }
      }
      deepDiff(o, {
        number: p.number,
        title: p.title,
        section: p.section,
        sectionCode: p.sectionCode,
        questionText: p.question,
        ...(p.statements !== undefined ? { statements: p.statements } : {}),
        ...(p.listMatch !== undefined ? { listMatch: p.listMatch } : {}),
        options: p.options,
        correctAnswer: p.isDeleted ? "DELETED" : p.correctAnswers[0],
        ...(p.correctAnswerDisplay !== undefined ? { correctAnswerDisplay: p.correctAnswerDisplay } : {}),
        ...(p.hasCaution !== undefined ? { hasCaution: p.hasCaution } : {}),
        ...(p.cautionNote !== undefined ? { cautionNote: p.cautionNote } : {}),
        ...(o.isDeleted !== undefined ? { isDeleted: p.isDeleted } : {}),
        conceptSections: p.explanation,
        optionAnalysis: p.optionNotes,
        ...(p.optionAnalysisHeading !== undefined ? { optionAnalysisHeading: p.optionAnalysisHeading } : {}),
        ...(p.relatedFactsSections !== undefined ? { relatedFactsSections: p.relatedFactsSections } : {}),
        ...(p.callouts !== undefined ? { callouts: p.callouts } : {}),
        ...(p.diagram !== undefined
          ? {
              diagram: {
                type: p.diagram.type,
                title: p.diagram.title,
                ...(p.diagram.caption !== undefined ? { caption: p.diagram.caption } : {}),
              },
            }
          : {}),
        ...(p.probableMcq !== undefined ? { probableMcq: p.probableMcq } : {}),
        ...(p.quickRevTopic !== undefined ? { quickRevTopic: p.quickRevTopic } : {}),
        ...(p.quickRevNote !== undefined ? { quickRevNote: p.quickRevNote } : {}),
      }, `${slug}.Q${o.number}`, diffs)
    }

    const outPath = path.join(outDir, `${slug}.json`)
    await fs.writeFile(outPath, JSON.stringify(doc, null, 2), "utf-8")
    totalQuestions += legacy.questions.length
    totalDiagrams += diagrams
    totalDiffs += diffs.length
    console.log(`${slug}: Qs=${legacy.questions.length} valid=true diagrams=${diagrams} deepDiffs=${diffs.length} -> ${outPath}`)
    if (diffs.length > 0) {
      for (const d of diffs.slice(0, 10)) console.log(`  DIFF: ${d}`)
    }
  }

  console.log(`\nTOTAL: questions=${totalQuestions} diagrams=${totalDiagrams} deepDiffs=${totalDiffs}`)
  if (totalDiffs > 0) process.exit(1)
}

main().catch((err) => {
  console.error("convert-legacy-solved-papers failed:", err)
  process.exit(1)
})
