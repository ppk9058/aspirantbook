import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import type { DiagramType } from "@/data/pyq-solved/types"
import type {
  ExamSolvedIndex,
  IndexedQuestionItem,
  SubjectCardSummary,
  SubjectChipSummary,
} from "@/lib/pyqs/subject-index"
import { buildSolutionHtml, buildStemHtml } from "./SolvedPaperCompact"
import { SolvedPaperDiagram } from "./SolvedPaperDiagram"

function formatKeyStatusBadge(status: IndexedQuestionItem["answerKeyStatus"]): string {
  switch (status) {
    case "FINAL":
      return "Official final key"
    case "PROVISIONAL":
      return "Official provisional key"
    case "UNOFFICIAL":
      return "Unofficial key"
    default:
      return "Key pending"
  }
}

export function SubjectQuestionsView({
  index,
  subject,
  chip,
  questions,
}: {
  index: ExamSolvedIndex
  subject: SubjectCardSummary
  chip: SubjectChipSummary | null
  questions: IndexedQuestionItem[]
}) {
  const examHref = `/pyqs/${index.examSlug}`
  const subjectHref = `${examHref}/subject/${subject.slug}`
  const heading = chip ? `${subject.name}: ${chip.name}` : subject.name

  return (
    <div className="sp-wrap max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground"
      >
        <Link
          href="/pyqs"
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>PYQs</span>
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <Link
          href={examHref}
          className="rounded-md px-1.5 py-0.5 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {index.examName}
        </Link>
        <span className="text-muted-foreground/40">/</span>
        {chip ? (
          <>
            <Link
              href={subjectHref}
              className="rounded-md px-1.5 py-0.5 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {subject.name}
            </Link>
            <span className="text-muted-foreground/40">/</span>
            <span className="rounded-md bg-muted/60 px-1.5 py-0.5 font-semibold text-foreground">
              {chip.name}
            </span>
          </>
        ) : (
          <span className="rounded-md bg-muted/60 px-1.5 py-0.5 font-semibold text-foreground">
            {subject.name}
          </span>
        )}
      </nav>

      <header className="space-y-3 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            {index.examName} — {heading}
          </h1>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary tabular-nums">
            {questions.length} {questions.length === 1 ? "question" : "questions"}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Solved {index.examName} questions with full explanations. Each card shows its paper&apos;s actual answer key status.
        </p>

        {subject.chips.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={subjectHref}
              prefetch={false}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                !chip
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-muted/50 text-foreground hover:border-primary/50 hover:text-primary"
              }`}
            >
              <span>All</span>
              <span className={!chip ? "opacity-80 tabular-nums" : "text-muted-foreground tabular-nums"}>
                {subject.count}
              </span>
            </Link>
            {subject.chips.map((c) => {
              const active = chip?.slug === c.slug
              return (
                <Link
                  key={c.slug}
                  href={`${subjectHref}/${c.slug}`}
                  prefetch={false}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "border-primary bg-primary text-primary-foreground font-semibold"
                      : "border-border bg-muted/50 text-foreground hover:border-primary/50 hover:text-primary"
                  }`}
                >
                  <span>{c.name}</span>
                  <span className={active ? "opacity-80 tabular-nums" : "text-muted-foreground tabular-nums"}>
                    {c.count}
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </header>

      <div className="space-y-4">
        {questions.map((item) => {
          const q = item.question
          const stemHtml = buildStemHtml(q, item.passage)
          const solHtml = buildSolutionHtml(q, false)
          const hasLegacyOnlyDiagram = Boolean(
            q.diagram?.type &&
              !q.diagram.svg &&
              !q.diagram.markup &&
              !q.diagram.imageUrl &&
              !q.diagram.textSummary
          )

          return (
            <article
              key={`${item.paperSlug}-${item.number}`}
              className="sp-card rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-muted px-2 py-0.5 font-semibold text-foreground">
                    {item.paperShortTitle} · Q{item.number}
                  </span>
                  <span className="rounded-md border border-border px-2 py-0.5 text-muted-foreground">
                    {item.chipLabel}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 font-medium ${
                      item.answerKeyStatus === "UNOFFICIAL"
                        ? "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                        : "border-border bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    {formatKeyStatusBadge(item.answerKeyStatus)}
                  </span>
                </div>
                <Link
                  href={`/pyqs/${item.paperSlug}#q-${item.number}`}
                  prefetch={false}
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  <span>Open in paper</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {/* Full stem (passage, question, statements, listMatch, images, tables) */}
              <div className="sp-stem" dangerouslySetInnerHTML={{ __html: stemHtml }} />

              {q.options.length > 0 && (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const isCorrect = !q.isDeleted && q.correctAnswers.includes(opt.letter)
                    return (
                      <li
                        key={opt.letter}
                        className={`rounded-xl border px-3 py-2 text-xs sm:text-sm ${
                          isCorrect
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 font-semibold"
                            : "border-border bg-background text-foreground"
                        }`}
                      >
                        <span className="mr-1.5 font-bold">({opt.letter})</span>
                        <span>{opt.text}</span>
                      </li>
                    )
                  })}
                </ul>
              )}

              {/* Full untruncated solution (answer, cautionNote, callouts, explanation blocks, tables, formulas, flowSteps, diagrams, optionNotes, relatedFacts) */}
              <div className="sp-sol" dangerouslySetInnerHTML={{ __html: solHtml }} />
              {hasLegacyOnlyDiagram && q.diagram?.type && (
                <SolvedPaperDiagram
                  type={q.diagram.type as DiagramType}
                  title={q.diagram.title}
                  caption={q.diagram.caption}
                />
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
