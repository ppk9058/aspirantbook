"use client"

import { useState, useRef } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  Rocket,
  ShieldCheck,
  Upload,
} from "lucide-react"
import type { SolvedAdminStatus } from "@/lib/pyqs/solved-admin-service"

interface PreviewResponse {
  valid: boolean
  fileType: "md" | "json"
  errors: string[]
  warnings: string[]
  stats: {
    questionCount?: number
    deletedCount?: number
    multipleCorrectCount?: number
    optionCounts?: Record<string, number>
    latexConvertedCount: number
    tablesParsedCount: number
    rawKb: number
    gzipKb: number
  }
  sampleQuestions: Array<{
    number: number
    question: string
    options: Array<{ letter: string; text: string }>
    answer: string
    explanationPreview: string
  }>
  meta: Record<string, any> | null
}

interface Props {
  initialStatus: SolvedAdminStatus
  initialError: string | null
  sampleTemplate: string
}

export function SolvedPaperAdminClient({
  initialStatus,
  initialError,
  sampleTemplate,
}: Props) {
  const [status, setStatus] = useState<SolvedAdminStatus>(initialStatus)
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const [bootstrapping, setBootstrapping] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [publishing, setPublishing] = useState(false)

  const [file, setFile] = useState<File | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const [slug, setSlug] = useState("")
  const [exam, setExam] = useState("bpsc")
  const [stage, setStage] = useState("PRELIMS")
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [examDate, setExamDate] = useState("")
  const [setCode, setSetCode] = useState("")
  const [title, setTitle] = useState("")
  const [shortTitle, setShortTitle] = useState("")
  const [sourceType, setSourceType] = useState<"OFFICIAL" | "MEMORY_BASED">("OFFICIAL")
  const [answerKeyStatus, setAnswerKeyStatus] = useState<
    "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
  >("PROVISIONAL")
  const [publishStatus, setPublishStatus] = useState<"PUBLISHED" | "DRAFT">("PUBLISHED")

  const [preview, setPreview] = useState<PreviewResponse | null>(null)

  const refreshStatus = async () => {
    const res = await fetch("/api/admin/solved-papers", { cache: "no-store" })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || "Failed to refresh status")
    setStatus(data)
  }

  const handleDownloadTemplate = () => {
    const blob = new Blob([sampleTemplate], { type: "text/markdown;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "solved-paper-template.md"
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleBootstrap = async () => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setBootstrapping(true)
    try {
      const res = await fetch("/api/admin/solved-papers/bootstrap-legacy", {
        method: "POST",
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to import & publish 67th–71st papers.")
      }
      await refreshStatus()
      setSuccessMsg(
        `Imported and published ${data.results.length} legacy papers (67th–71st) to R2 and Neon. New paper publishing is now unlocked!`
      )
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Bootstrap failed.")
    } finally {
      setBootstrapping(false)
    }
  }

  const buildFormData = () => {
    const fd = new FormData()
    if (file) fd.append("file", file)
    fd.append(
      "meta",
      JSON.stringify({
        slug: slug.trim().toLowerCase(),
        exam: exam.trim().toLowerCase(),
        stage: stage.trim().toUpperCase(),
        year: Number(year),
        examDate: examDate.trim() || undefined,
        setCode: setCode.trim() || undefined,
        title: title.trim(),
        shortTitle: shortTitle.trim() || title.trim(),
        sourceType,
        answerKeyStatus,
      })
    )
    fd.append("status", publishStatus)
    return fd
  }

  const handlePreview = async () => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setPreview(null)
    if (!file) {
      setErrorMsg("Please select a .md or .json file first.")
      return
    }
    setPreviewing(true)
    try {
      const res = await fetch("/api/admin/solved-papers/preview", {
        method: "POST",
        body: buildFormData(),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Preview failed.")
      }
      setPreview(data)
      if (data.valid) {
        setSuccessMsg(
          `Validation passed: ${data.stats.questionCount ?? 0} questions (${data.stats.gzipKb} KB gzipped). Ready to publish.`
        )
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Preview failed.")
    } finally {
      setPreviewing(false)
    }
  }

  const handlePublish = async () => {
    setErrorMsg(null)
    setSuccessMsg(null)
    if (!status.bootstrapComplete) {
      setErrorMsg("Publishing is blocked until 67th–71st are imported and published.")
      return
    }
    if (!file || !preview?.valid) {
      setErrorMsg("Please preview and pass validation before publishing.")
      return
    }
    setPublishing(true)
    try {
      const res = await fetch("/api/admin/solved-papers/publish", {
        method: "POST",
        body: buildFormData(),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Publish failed.")
      }
      await refreshStatus()
      setSuccessMsg(
        `Published ${data.result.slug} (v${data.result.contentVersion}, ${data.result.status}) — ${data.result.questionCount} questions written to R2 & Neon.`
      )
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Publish failed.")
    } finally {
      setPublishing(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/pyqs"
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              PYQ Studio
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Admin Only
            </span>
          </div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Publish Solved PYQ Paper (Code-Free)
          </h1>
          <p className="text-sm text-muted-foreground">
            Upload a `.md` or `.json` file, fill metadata, preview &amp; validate, then publish straight to R2 and Neon — no deploy needed.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Sample .md Template
        </button>
      </div>

      {/* Status alerts */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Step 1: One-click Bootstrap 67th-71st */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              {status.bootstrapComplete ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5 text-amber-600" aria-hidden="true" />
              )}
              Step 1: Legacy Papers (67th–71st BPSC)
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {status.bootstrapComplete
                ? "All 5 legacy papers are published in R2 & Neon. Publishing new papers is unlocked."
                : "New paper publishing is locked until all 5 legacy papers (67th–71st) are imported and published to R2 & Neon."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleBootstrap}
            disabled={bootstrapping || !status.r2Configured}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {bootstrapping ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Rocket className="h-4 w-4" aria-hidden="true" />
            )}
            {status.bootstrapComplete
              ? "Re-sync 67th–71st"
              : "Import & Publish 67th–71st"}
          </button>
        </div>

        {!status.r2Configured && (
          <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
            R2 storage environment variables are not configured on this server.
          </p>
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {status.legacyStatuses.map((ls) => {
            const ok = ls.publishedInDb && ls.hasR2Key
            const label = ls.slug.replace("-bpsc-prelims-solved", "").toUpperCase()
            return (
              <div
                key={ls.slug}
                className={`rounded-xl border p-3 text-xs ${
                  ok
                    ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
                    : "border-amber-500/30 bg-amber-500/5 text-amber-800 dark:text-amber-300"
                }`}
              >
                <div className="font-bold">{label} BPSC</div>
                <div className="mt-0.5">
                  {ok ? `Published (v${ls.contentVersion ?? 1})` : ls.status || "Pending"}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Step 2: Upload & Metadata Form */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
        <h2 className="text-base font-bold text-foreground">
          Step 2: Upload `.md` or `.json` &amp; Fill Metadata
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Question Paper File (`.md` or `.json`)
            </label>
            <input
              ref={fileRef}
              type="file"
              accept=".md,.markdown,.json"
              onChange={(e) => {
                const f = e.target.files?.[0] || null
                setFile(f)
                setPreview(null)
              }}
              className="block w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary"
            />
          </div>

          <label className="block text-xs font-semibold text-foreground">
            Slug *
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. 66th-bpsc-prelims-solved"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Exam *
            <input
              value={exam}
              onChange={(e) => setExam(e.target.value)}
              placeholder="bpsc, upsc, ssc, railway"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Stage
            <input
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              placeholder="PRELIMS"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Year *
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Exam Date
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Set / Series
            <input
              value={setCode}
              onChange={(e) => setSetCode(e.target.value)}
              placeholder="Series A"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground sm:col-span-2">
            Title *
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="66th BPSC Prelims — Complete Solved Question Paper"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Short Title
            <input
              value={shortTitle}
              onChange={(e) => setShortTitle(e.target.value)}
              placeholder="66th BPSC Prelims"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Source Type
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as "OFFICIAL" | "MEMORY_BASED")}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            >
              <option value="OFFICIAL">OFFICIAL</option>
              <option value="MEMORY_BASED">MEMORY_BASED</option>
            </select>
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Answer Key Status
            <select
              value={answerKeyStatus}
              onChange={(e) =>
                setAnswerKeyStatus(
                  e.target.value as "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
                )
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            >
              <option value="FINAL">FINAL</option>
              <option value="PROVISIONAL">PROVISIONAL</option>
              <option value="UNOFFICIAL">UNOFFICIAL</option>
              <option value="PENDING">PENDING</option>
            </select>
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Publish Status
            <select
              value={publishStatus}
              onChange={(e) => setPublishStatus(e.target.value as "PUBLISHED" | "DRAFT")}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm font-normal text-foreground"
            >
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="DRAFT">DRAFT</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handlePreview}
            disabled={previewing || !file}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            {previewing ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <FileText className="h-4 w-4" aria-hidden="true" />
            )}
            Preview &amp; Validate
          </button>

          <button
            type="button"
            onClick={handlePublish}
            disabled={
              publishing ||
              !status.bootstrapComplete ||
              !status.r2Configured ||
              !preview?.valid
            }
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {publishing ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-4 w-4" aria-hidden="true" />
            )}
            Publish to R2 &amp; Neon
          </button>
        </div>
      </section>

      {/* Preview Output */}
      {preview && (
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground">Preview &amp; Validation Report</h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                preview.valid
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              {preview.valid ? "VALID" : `${preview.errors.length} ERROR(S)`}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-xl border border-border bg-background p-3">
              <div className="text-muted-foreground">Questions</div>
              <div className="mt-1 text-lg font-bold text-foreground">
                {preview.stats.questionCount ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <div className="text-muted-foreground">Tables</div>
              <div className="mt-1 text-lg font-bold text-foreground">
                {preview.stats.tablesParsedCount}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <div className="text-muted-foreground">Math Converted</div>
              <div className="mt-1 text-lg font-bold text-foreground">
                {preview.stats.latexConvertedCount}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <div className="text-muted-foreground">Gzipped Size</div>
              <div className="mt-1 text-lg font-bold text-foreground">
                {preview.stats.gzipKb} KB
              </div>
            </div>
          </div>

          {preview.errors.length > 0 && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
              <div className="mb-1 font-bold">Errors (must fix before publishing):</div>
              <ul className="list-disc space-y-0.5 pl-4">
                {preview.errors.slice(0, 30).map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}

          {preview.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-800 dark:text-amber-300">
              <div className="mb-1 font-bold">Warnings:</div>
              <ul className="list-disc space-y-0.5 pl-4">
                {preview.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {preview.sampleQuestions.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Sample Questions (first {preview.sampleQuestions.length})
              </div>
              {preview.sampleQuestions.map((q) => (
                <div
                  key={q.number}
                  className="space-y-2 rounded-xl border border-border bg-background p-4 text-sm"
                >
                  <div className="font-bold text-foreground">
                    Q{q.number}. {q.question}
                  </div>
                  <ul className="grid grid-cols-1 gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                    {q.options.map((o) => (
                      <li key={o.letter}>
                        <b>({o.letter})</b> {o.text}
                      </li>
                    ))}
                  </ul>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    Answer: {q.answer}
                  </div>
                  {q.explanationPreview && (
                    <p className="text-xs text-muted-foreground">{q.explanationPreview}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Existing Published Papers Table */}
      <section className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-xs">
        <h2 className="text-base font-bold text-foreground">
          Papers in Neon (`SolvedPaper` table: {status.papers.length})
        </h2>
        {status.papers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No rows yet. Click &ldquo;Import &amp; Publish 67th–71st&rdquo; above to bootstrap.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Slug</th>
                  <th className="py-2 pr-3 font-semibold">Year</th>
                  <th className="py-2 pr-3 font-semibold">Qs</th>
                  <th className="py-2 pr-3 font-semibold">Key</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 pr-3 font-semibold">Version</th>
                  <th className="py-2 font-semibold">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {status.papers.map((p) => (
                  <tr key={p.slug}>
                    <td className="py-2 pr-3 font-medium text-foreground">{p.slug}</td>
                    <td className="py-2 pr-3 text-muted-foreground">{p.year}</td>
                    <td className="py-2 pr-3 text-muted-foreground">{p.questionCount}</td>
                    <td className="py-2 pr-3 text-muted-foreground">{p.answerKeyStatus}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          p.status === "PUBLISHED"
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-muted-foreground">v{p.contentVersion}</td>
                    <td className="py-2">
                      <Link
                        href={`/pyqs/${p.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                      >
                        Open
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
