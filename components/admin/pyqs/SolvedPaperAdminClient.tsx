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
import {
  updateQueuedItemOverride,
  type CategoryOverride,
  type CategoryOverrideMap,
} from "@/lib/pyqs/solved-category-overrides"
import {
  QuestionCategoryEditor,
  type PreviewCategoryQuestion,
  type PreviewTaxonomyInfo,
} from "./QuestionCategoryEditor"

interface PreviewResponse {
  valid: boolean
  fileType: "md" | "json" | "csv"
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
  taxonomyStats?: {
    total: number
    uncategorisedOrMissing: number
    unknownCount: number
  }
  taxonomy?: PreviewTaxonomyInfo | null
  allQuestions?: PreviewCategoryQuestion[]
  sampleQuestions: Array<{
    number: number
    question: string
    options: Array<{ letter: string; text: string }>
    answer: string
    explanationPreview: string
    subject?: string
    topic?: string
    subTopic?: string
    taxonomyWarning?: string
  }>
  meta: Record<string, any> | null
}

interface QueuedPaperItem {
  id: string
  file: File
  slug: string
  exam: string
  stage: string
  year: string
  title: string
  state: "pending" | "previewing" | "valid" | "invalid" | "publishing" | "published" | "error"
  message: string | null
  questionCount?: number
  gzipKb?: number
  previewQuestions?: PreviewCategoryQuestion[]
  taxonomy?: PreviewTaxonomyInfo | null
  categoryOverrides?: CategoryOverrideMap
  categoryFilter?: "all" | "issues"
  expanded?: boolean
}

const SAMPLE_CSV_TEMPLATE = [
  "number,sectionCode,sectionTitleEn,subject,topic,subTopic,titleEn,questionEn,optionAEn,optionBEn,optionCEn,optionDEn,optionEEn,correctAnswers,correctAnswerDisplayEn,isDeleted,explanationEn",
  '1,GS,General Studies,Polity,constitutional and statutory bodies,,Election Commission Article,Which Article deals with the Election Commission of India?,Article 280,Article 315,Article 324,Article 356,,C,(C) Article 324,false,Article 324 vests superintendence of elections in the Election Commission.',
  '2,GS,General Studies,Uncategorised,Uncategorised,,Deleted Sample,Sample dropped question?,Option A,Option B,Option C,Option D,,DELETED,DELETED,true,Dropped after final objection review.',
].join("\n")

function deriveMetaFromFilename(filename: string, defaultExam: string, defaultStage: string, defaultYear: string) {
  const base = filename.replace(/\.(md|markdown|json|csv)$/i, "").trim()
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  const yearMatch = base.match(/\b(19|20)\d{2}\b/)
  const year = yearMatch ? yearMatch[0] : defaultYear
  const title = base
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
  const examMatch = slug.match(/^(bpsc|upsc|ssc|railway|rrb|bank|ibps|sbi|uppsc|mppsc|jpsc|rpsc)\b/)
  const exam = examMatch ? examMatch[1] : defaultExam
  return { slug, exam, stage: defaultStage, year, title }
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
  const [queue, setQueue] = useState<QueuedPaperItem[]>([])
  const [batchRunning, setBatchRunning] = useState(false)
  const [categoryOverrides, setCategoryOverrides] = useState<Record<string, CategoryOverride>>({})
  const [categoryFilter, setCategoryFilter] = useState<"all" | "issues">("all")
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

  const handleDownloadCsvTemplate = () => {
    const blob = new Blob([SAMPLE_CSV_TEMPLATE], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "solved-paper-template.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const buildFormDataForItem = (item: QueuedPaperItem) => {
    const fd = new FormData()
    fd.append("file", item.file)
    fd.append(
      "meta",
      JSON.stringify({
        slug: item.slug.trim().toLowerCase(),
        exam: item.exam.trim().toLowerCase(),
        stage: item.stage.trim().toUpperCase(),
        year: Number(item.year),
        title: item.title.trim(),
        shortTitle: item.title.trim(),
        sourceType,
        answerKeyStatus,
      })
    )
    fd.append("status", publishStatus)
    const itemOverrides = item.categoryOverrides
    if (itemOverrides && Object.keys(itemOverrides).length > 0) {
      fd.append("categoryOverrides", JSON.stringify(itemOverrides))
    }
    return fd
  }

  const handlePreviewQueue = async () => {
    if (queue.length === 0) return
    setErrorMsg(null)
    setSuccessMsg(null)
    setBatchRunning(true)
    let validCount = 0
    try {
      for (const item of queue) {
        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, state: "previewing", message: null } : q))
        )
        try {
          const res = await fetch("/api/admin/solved-papers/preview", {
            method: "POST",
            body: buildFormDataForItem(item),
          })
          const data = await res.json()
          if (!res.ok) {
            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id ? { ...q, state: "invalid", message: data.error || "Preview failed" } : q
              )
            )
            continue
          }
          if (data.valid) validCount += 1
          const itemOverrides: CategoryOverrideMap = {}
          if (Array.isArray(data.allQuestions)) {
            for (const aq of data.allQuestions) {
              itemOverrides[String(aq.number)] = {
                subject: aq.subject || "",
                topic: aq.topic || "",
                subTopic: aq.subTopic || "",
              }
            }
          }
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? {
                    ...q,
                    state: data.valid ? "valid" : "invalid",
                    questionCount: data.stats?.questionCount ?? 0,
                    gzipKb: data.stats?.gzipKb ?? 0,
                    previewQuestions: Array.isArray(data.allQuestions) ? data.allQuestions : [],
                    taxonomy: data.taxonomy ?? null,
                    categoryOverrides: itemOverrides,
                    categoryFilter: "all",
                    message: data.valid
                      ? `${data.stats?.questionCount ?? 0} Qs (${data.stats?.gzipKb ?? 0} KB gz)`
                      : (data.errors?.[0] || "Validation errors found"),
                  }
                : q
            )
          )
        } catch (err) {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? { ...q, state: "error", message: err instanceof Error ? err.message : "Preview failed" }
                : q
            )
          )
        }
      }
      setSuccessMsg(`Previewed ${queue.length} queued file(s): ${validCount} valid and ready to publish.`)
    } finally {
      setBatchRunning(false)
    }
  }

  const handlePublishQueue = async () => {
    if (!status.bootstrapComplete) {
      setErrorMsg("Publishing is blocked until 67th–71st are imported and published.")
      return
    }
    const validItems = queue.filter((q) => q.state === "valid")
    if (validItems.length === 0) {
      setErrorMsg("Preview the queue first — no valid files are ready to publish.")
      return
    }
    setErrorMsg(null)
    setSuccessMsg(null)
    setBatchRunning(true)
    let publishedCount = 0
    try {
      for (const item of validItems) {
        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, state: "publishing", message: null } : q))
        )
        try {
          const res = await fetch("/api/admin/solved-papers/publish", {
            method: "POST",
            body: buildFormDataForItem(item),
          })
          const data = await res.json()
          if (!res.ok) {
            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id ? { ...q, state: "error", message: data.error || "Publish failed" } : q
              )
            )
            continue
          }
          publishedCount += 1
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? {
                    ...q,
                    state: "published",
                    message: `Published v${data.result.contentVersion} (${data.result.questionCount} Qs)`,
                  }
                : q
            )
          )
        } catch (err) {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? { ...q, state: "error", message: err instanceof Error ? err.message : "Publish failed" }
                : q
            )
          )
        }
      }
      if (publishedCount > 0) {
        await refreshStatus()
      }
      setSuccessMsg(`Published ${publishedCount} of ${validItems.length} valid queued paper(s) to R2 & Neon.`)
    } finally {
      setBatchRunning(false)
    }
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
    if (Object.keys(categoryOverrides).length > 0) {
      fd.append("categoryOverrides", JSON.stringify(categoryOverrides))
    }
    return fd
  }

  const handlePreview = async () => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setPreview(null)
    setCategoryOverrides({})
    setCategoryFilter("all")
    if (!file) {
      setErrorMsg("Please select a .md, .json, or .csv file first.")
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
      if (Array.isArray(data.allQuestions)) {
        const next: Record<string, CategoryOverride> = {}
        for (const q of data.allQuestions) {
          next[String(q.number)] = {
            subject: q.subject || "",
            topic: q.topic || "",
            subTopic: q.subTopic || "",
          }
        }
        setCategoryOverrides(next)
      }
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
            Upload one or more `.md`, `.json`, or `.csv` files, preview &amp; validate, then publish straight to R2 and Neon — no deploy needed.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Sample .md
          </button>
          <button
            type="button"
            onClick={handleDownloadCsvTemplate}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Sample .csv
          </button>
        </div>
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
          Step 2: Upload `.md`, `.json`, or `.csv` (Single or Multiple)
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Question Paper File(s) (`.md`, `.json`, or Excel `.csv` — select multiple to queue)
            </label>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept=".md,.markdown,.json,.csv"
              onChange={(e) => {
                const selected = Array.from(e.target.files || [])
                setPreview(null)
                if (selected.length <= 1) {
                  setQueue([])
                  const f = selected[0] || null
                  setFile(f)
                  if (f && !slug.trim()) {
                    const derived = deriveMetaFromFilename(f.name, exam, stage, year)
                    setSlug(derived.slug)
                    if (!title.trim()) setTitle(derived.title)
                    if (derived.year) setYear(derived.year)
                  }
                } else {
                  setFile(null)
                  setQueue(
                    selected.map((f, idx) => {
                      const d = deriveMetaFromFilename(f.name, exam, stage, year)
                      return {
                        id: `${f.name}-${f.size}-${idx}`,
                        file: f,
                        slug: d.slug,
                        exam: d.exam,
                        stage: d.stage,
                        year: d.year,
                        title: d.title,
                        state: "pending",
                        message: null,
                      }
                    })
                  )
                }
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

        {queue.length > 0 ? (
          <div className="space-y-3 pt-2">
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="p-2.5 font-semibold">File</th>
                    <th className="p-2.5 font-semibold">Slug</th>
                    <th className="p-2.5 font-semibold">Exam</th>
                    <th className="p-2.5 font-semibold">Year</th>
                    <th className="p-2.5 font-semibold">Title</th>
                    <th className="p-2.5 font-semibold">Status</th>
                    <th className="p-2.5 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {queue.map((item) => (
                    <tr key={item.id}>
                      <td className="p-2.5 font-medium text-foreground">{item.file.name}</td>
                      <td className="p-2.5">
                        <input
                          value={item.slug}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.id === item.id ? { ...q, slug: e.target.value, state: "pending" } : q
                              )
                            )
                          }
                          className="min-h-[36px] w-44 rounded-lg border border-border bg-background px-2 text-xs text-foreground"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          value={item.exam}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.id === item.id ? { ...q, exam: e.target.value, state: "pending" } : q
                              )
                            )
                          }
                          className="min-h-[36px] w-20 rounded-lg border border-border bg-background px-2 text-xs text-foreground"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          value={item.year}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.id === item.id ? { ...q, year: e.target.value, state: "pending" } : q
                              )
                            )
                          }
                          className="min-h-[36px] w-20 rounded-lg border border-border bg-background px-2 text-xs text-foreground"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          value={item.title}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.id === item.id ? { ...q, title: e.target.value, state: "pending" } : q
                              )
                            )
                          }
                          className="min-h-[36px] w-48 rounded-lg border border-border bg-background px-2 text-xs text-foreground"
                        />
                      </td>
                      <td className="p-2.5">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            item.state === "published" || item.state === "valid"
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                              : item.state === "invalid" || item.state === "error"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {item.state.toUpperCase()}
                        </span>
                        {item.message && (
                          <div className="mt-1 text-[11px] text-muted-foreground">{item.message}</div>
                        )}
                      </td>
                      <td className="p-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {item.previewQuestions && item.previewQuestions.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setQueue((prev) =>
                                  prev.map((q) =>
                                    q.id === item.id ? { ...q, expanded: !q.expanded } : q
                                  )
                                )
                              }
                              className="rounded-md border border-border bg-background px-2 py-1 text-[11px] font-semibold text-foreground hover:bg-muted"
                            >
                              {item.expanded ? "Hide" : "Edit categories"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setQueue((prev) => prev.filter((q) => q.id !== item.id))}
                            className="rounded-md border border-border bg-background px-2 py-1 text-[11px] font-semibold text-destructive hover:bg-destructive/10"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {queue
              .filter((item) => item.expanded && item.previewQuestions && item.previewQuestions.length > 0)
              .map((item) => (
                <div
                  key={`editor-${item.id}`}
                  className="rounded-xl border border-border bg-card p-4"
                >
                  <QuestionCategoryEditor
                    heading={`Categories for ${item.file.name} (${item.previewQuestions!.length} Qs)`}
                    questions={item.previewQuestions!}
                    taxonomy={item.taxonomy ?? null}
                    overrides={item.categoryOverrides || {}}
                    filter={item.categoryFilter || "all"}
                    onFilterChange={(nextFilter) =>
                      setQueue((prev) =>
                        prev.map((q) =>
                          q.id === item.id ? { ...q, categoryFilter: nextFilter } : q
                        )
                      )
                    }
                    onChangeOverride={(qNum, nextOv) =>
                      setQueue((prev) => updateQueuedItemOverride(prev, item.id, qNum, nextOv))
                    }
                  />
                </div>
              ))}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePreviewQueue}
                disabled={batchRunning}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-muted disabled:opacity-50"
              >
                {batchRunning ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileText className="h-4 w-4" aria-hidden="true" />
                )}
                Preview All ({queue.length})
              </button>
              <button
                type="button"
                onClick={handlePublishQueue}
                disabled={
                  batchRunning ||
                  !status.bootstrapComplete ||
                  !status.r2Configured ||
                  !queue.some((q) => q.state === "valid")
                }
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {batchRunning ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="h-4 w-4" aria-hidden="true" />
                )}
                Publish Valid ({queue.filter((q) => q.state === "valid").length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setQueue([])
                  if (fileRef.current) fileRef.current.value = ""
                }}
                disabled={batchRunning}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground hover:bg-muted disabled:opacity-50"
              >
                Clear Queue
              </button>
            </div>
          </div>
        ) : (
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
        )}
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

          {preview.allQuestions && preview.allQuestions.length > 0 && (
            <QuestionCategoryEditor
              questions={preview.allQuestions}
              taxonomy={preview.taxonomy ?? null}
              overrides={categoryOverrides}
              filter={categoryFilter}
              onFilterChange={setCategoryFilter}
              onChangeOverride={(qNum, nextOv) =>
                setCategoryOverrides((prev) => ({
                  ...prev,
                  [String(qNum)]: nextOv,
                }))
              }
            />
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
