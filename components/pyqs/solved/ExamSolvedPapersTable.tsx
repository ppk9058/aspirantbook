import Link from "next/link"
import { ArrowRight, Calendar, Download } from "lucide-react"
import type { SolvedPaperTableRow } from "@/lib/pyqs/subject-index"

function formatKeyStatus(status: SolvedPaperTableRow["answerKeyStatus"]): string {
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

export function ExamSolvedPapersTable({
  examName,
  papers,
}: {
  examName: string
  papers: SolvedPaperTableRow[]
}) {
  if (papers.length === 0) return null

  // Hide the Hindi column entirely while no published paper has Hindi enabled.
  const showHindi = papers.some((paper) => paper.hasHindi)

  return (
    <section className="space-y-4">
      <div className="space-y-1.5">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {examName} Solved Papers by Year
        </h2>
        <p className="text-sm text-muted-foreground max-w-3xl">
          Open any solved paper to read questions with answers and detailed explanations. Download the clean PDF where available to practise under exam conditions first.
        </p>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Paper</th>
              <th className="px-4 py-3">Solved</th>
              <th className="px-4 py-3">Answer key</th>
              <th className="px-4 py-3">English</th>
              {showHindi && <th className="px-4 py-3">Hindi</th>}
              <th className="px-4 py-3">Question paper PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {papers.map((paper) => (
              <tr key={paper.slug} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3.5 font-semibold text-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span>
                      {paper.shortTitle} ({paper.year})
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                  {paper.solvedCount === paper.totalCount
                    ? `${paper.solvedCount} solved`
                    : `${paper.solvedCount} of ${paper.totalCount} solved`}
                </td>
                <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                  {formatKeyStatus(paper.answerKeyStatus)}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {paper.hasEnglish ? (
                    <Link
                      href={paper.englishHref}
                      className="inline-flex items-center gap-1 font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      <span>Open solved paper</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span className="text-muted-foreground/60">—</span>
                  )}
                </td>
                {showHindi && (
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {paper.hasHindi && paper.hindiHref ? (
                      <Link
                        href={paper.hindiHref}
                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                      >
                        <span>हिन्दी में पढ़ें</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <span className="text-muted-foreground/60">—</span>
                    )}
                  </td>
                )}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  {paper.pdfHref ? (
                    <a
                      href={paper.pdfHref}
                      className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </a>
                  ) : (
                    <span className="text-muted-foreground/60">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="space-y-3 md:hidden">
        {papers.map((paper) => (
          <div
            key={paper.slug}
            className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-foreground text-sm">
                <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span>
                  {paper.shortTitle} ({paper.year})
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                {paper.solvedCount === paper.totalCount
                  ? `${paper.solvedCount} solved`
                  : `${paper.solvedCount}/${paper.totalCount}`}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              {formatKeyStatus(paper.answerKeyStatus)}
            </div>
            <div className="flex flex-wrap gap-2">
              {paper.hasEnglish && (
                <Link
                  href={paper.englishHref}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>Solved paper</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
              {paper.hasHindi && paper.hindiHref && (
                <Link
                  href={paper.hindiHref}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>हिन्दी</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
              {paper.pdfHref && (
                <a
                  href={paper.pdfHref}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>PDF</span>
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
