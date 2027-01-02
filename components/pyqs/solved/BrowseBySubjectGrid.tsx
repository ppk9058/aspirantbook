import Link from "next/link"
import type { SubjectCardSummary } from "@/lib/pyqs/subject-index"

export function BrowseBySubjectGrid({
  examSlug,
  examName,
  totalQuestions,
  subjects,
}: {
  examSlug: string
  examName: string
  totalQuestions: number
  subjects: SubjectCardSummary[]
}) {
  if (subjects.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="space-y-1.5">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Browse {examName} Questions by Subject
        </h2>
        <p className="text-sm text-muted-foreground max-w-3xl">
          {totalQuestions.toLocaleString("en-IN")} categorised questions from our published {examName} solved papers. Pick a subject to revise everything under it, or choose a topic chip for focused practice.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {subjects.map((subject) => (
          <div
            key={subject.slug}
            className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-primary/40"
          >
            <Link
              href={`/pyqs/${examSlug}/subject/${subject.slug}`}
              prefetch={false}
              className="flex items-baseline justify-between gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
            >
              <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                {subject.name}
              </h3>
              <span className="shrink-0 text-sm font-bold tabular-nums text-primary">
                {subject.count}
              </span>
            </Link>

            {subject.chips.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {subject.chips.map((chip) => (
                  <Link
                    key={chip.slug}
                    href={`/pyqs/${examSlug}/subject/${subject.slug}/${chip.slug}`}
                    prefetch={false}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-foreground hover:border-primary/50 hover:bg-primary/10 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>{chip.name}</span>
                    <span className="tabular-nums text-muted-foreground">{chip.count}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
