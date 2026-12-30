import * as React from "react"
import { SolvedPaperDiagram } from "@/components/pyqs/solved/SolvedPaperDiagram"
import type { SolvedContentSection, SolvedQuestion, SolvedTable } from "@/data/pyq-solved/types"
import { loadLocalSolvedPaperPayload } from "./solved-paper-loader"
import type {
  SolvedContentBlock,
  SolvedPaperDocument,
  SolvedQuestionUnified,
  UnifiedOptionLetter,
} from "./solved-schema"

// Ensure classic JSX transform in tsx/Node sees React for SolvedPaperDiagram.
;(globalThis as unknown as { React: typeof React }).React = React

export const LEGACY_BPSC_SLUGS = [
  "67th-bpsc-prelims-solved",
  "68th-bpsc-prelims-solved",
  "69th-bpsc-prelims-solved",
  "70th-bpsc-prelims-solved",
  "71st-bpsc-prelims-solved",
] as const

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

function convertQuestion(
  q: SolvedQuestion,
  renderStatic: (el: React.ReactElement) => string
): SolvedQuestionUnified {
  const isDeleted = Boolean(q.isDeleted) || q.correctAnswer === "DELETED"
  const correctAnswers: UnifiedOptionLetter[] = isDeleted
    ? []
    : [q.correctAnswer].filter((a): a is UnifiedOptionLetter =>
        ["A", "B", "C", "D", "E"].includes(a)
      )

  const diagram = q.diagram
    ? {
        type: q.diagram.type,
        title: loc(q.diagram.title),
        ...(q.diagram.caption ? { caption: loc(q.diagram.caption) } : {}),
        markup: renderStatic(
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

/**
 * Convert a legacy 67th–71st BPSC Prelims TypeScript module into a unified
 * `SolvedPaperDocument` without modifying any source data files.
 */
export async function convertLegacyBpscPaperToDocument(
  slug: (typeof LEGACY_BPSC_SLUGS)[number]
): Promise<SolvedPaperDocument> {
  const legacy = await loadLocalSolvedPaperPayload(slug)
  if (!legacy) {
    throw new Error(`Legacy solved paper not found: ${slug}`)
  }
  const { renderToStaticMarkup } = await import("react-dom/server")

  return {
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
    questions: legacy.questions.map((q) => convertQuestion(q, renderToStaticMarkup)),
  }
}
