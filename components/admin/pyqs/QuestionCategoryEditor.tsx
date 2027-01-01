"use client"

import type { CategoryOverride, CategoryOverrideMap } from "@/lib/pyqs/solved-category-overrides"

export interface PreviewTaxonomyInfo {
  exam: string
  examName: string
  subjects: Array<{
    slug: string
    name: string
    chipField: "topic" | "subTopic"
    topics: Array<{ slug: string; name: string }>
  }>
}

export interface PreviewCategoryQuestion {
  number: number
  title: string
  questionPreview: string
  subject: string
  topic: string
  subTopic: string
  taxonomyWarning?: string
}

interface QuestionCategoryEditorProps {
  questions: PreviewCategoryQuestion[]
  taxonomy: PreviewTaxonomyInfo | null
  overrides: CategoryOverrideMap
  filter: "all" | "issues"
  onFilterChange: (next: "all" | "issues") => void
  onChangeOverride: (questionNumber: number, next: CategoryOverride) => void
  heading?: string
}

export function QuestionCategoryEditor({
  questions,
  taxonomy,
  overrides,
  filter,
  onFilterChange,
  onChangeOverride,
  heading,
}: QuestionCategoryEditorProps) {
  if (questions.length === 0) return null

  const checkRow = (qNum: number) => {
    const ov = overrides[String(qNum)] || { subject: "", topic: "", subTopic: "" }
    const s = ov.subject.trim()
    const t = ov.topic.trim()
    const missing = !s || s.toLowerCase() === "uncategorised"
    let unknownMsg: string | null = null
    if (!missing && taxonomy) {
      const matchedSubj = taxonomy.subjects.find(
        (sub) => sub.name.toLowerCase() === s.toLowerCase() || sub.slug === s.toLowerCase()
      )
      if (!matchedSubj) {
        unknownMsg = `Unknown subject "${s}"`
      } else if (t && matchedSubj.chipField !== "subTopic") {
        const matchedTopic = matchedSubj.topics.find(
          (tp) => tp.name.toLowerCase() === t.toLowerCase() || tp.slug === t.toLowerCase()
        )
        if (!matchedTopic) {
          unknownMsg = `Unknown topic "${t}" under "${matchedSubj.name}"`
        }
      }
    }
    return { ov, missing, unknownMsg }
  }

  const liveMissing = questions.filter((q) => checkRow(q.number).missing).length
  const liveUnknown = questions.filter((q) => Boolean(checkRow(q.number).unknownMsg)).length
  const visibleRows =
    filter === "issues"
      ? questions.filter((q) => {
          const c = checkRow(q.number)
          return c.missing || Boolean(c.unknownMsg)
        })
      : questions

  return (
    <div className="space-y-3 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {heading || `Question Categories (${questions.length} total)`}
          </div>
          <p className="text-xs text-muted-foreground">
            {liveMissing} Uncategorised / missing subject · {liveUnknown} unknown category
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onFilterChange("all")}
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
              filter === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground"
            }`}
          >
            All ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => onFilterChange("issues")}
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
              filter === "issues"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-border bg-background text-foreground"
            }`}
          >
            Unknown / missing ({liveMissing + liveUnknown})
          </button>
        </div>
      </div>

      {visibleRows.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No unknown or missing categories found.
        </p>
      ) : (
        <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
          {visibleRows.map((q) => {
            const { ov, missing, unknownMsg } = checkRow(q.number)
            return (
              <div
                key={q.number}
                className={`space-y-2 rounded-lg border p-3 text-xs ${
                  unknownMsg
                    ? "border-amber-500/50 bg-amber-500/5"
                    : missing
                      ? "border-border bg-muted/30"
                      : "border-border bg-background"
                }`}
              >
                <div className="font-semibold text-foreground">
                  Q{q.number}: {q.title || q.questionPreview}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <label className="space-y-0.5 text-[11px] font-medium text-muted-foreground">
                    <span>Subject</span>
                    <input
                      type="text"
                      value={ov.subject}
                      placeholder="Uncategorised"
                      onChange={(e) =>
                        onChangeOverride(q.number, { ...ov, subject: e.target.value })
                      }
                      className="w-full rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="space-y-0.5 text-[11px] font-medium text-muted-foreground">
                    <span>Topic</span>
                    <input
                      type="text"
                      value={ov.topic}
                      placeholder="Topic"
                      onChange={(e) =>
                        onChangeOverride(q.number, { ...ov, topic: e.target.value })
                      }
                      className="w-full rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="space-y-0.5 text-[11px] font-medium text-muted-foreground">
                    <span>Sub-topic (optional)</span>
                    <input
                      type="text"
                      value={ov.subTopic}
                      placeholder="Optional"
                      onChange={(e) =>
                        onChangeOverride(q.number, { ...ov, subTopic: e.target.value })
                      }
                      className="w-full rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                </div>
                {unknownMsg && (
                  <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                    {unknownMsg}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
