"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileDown,
  FileJson,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Rocket,
  Sigma,
  Trash2,
  UploadCloud,
} from "lucide-react"

interface SolvedPaperRow {
  slug: string
  exam: string
  stage: string
  year: number
  title: string
  shortTitle: string
  languages: string[]
  questionCount: number
  sourceType: string
  answerKeyStatus: string
  r2Key: string | null
  r2KeyHi: string | null
  contentVersion: number
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED"
  updatedAt: string
}

interface PreviewData {
  meta: {
    slug: string
    exam: string
    stage: string
    year: number
    shift?: string
    title: string
    shortTitle: string
    subtitle: string
    sourceType: string
    answerKeyStatus: string
    contentVersion: number
    sectionsCount?: number
  }
  validation: {
    valid: boolean
    errors: string[]
    warnings: string[]
    stats: {
      questionCount: number
      deletedCount: number
      multipleCorrectCount: number
      hasCompleteHindi: boolean
    }
    missingHindiQuestions: number[]
  }
  sampleQuestions: {
    number: number
    title: string
    question: string
    options: { letter: string; text: string }[]
    correctAnswers: string[]
    isDeleted: boolean
    hasImage?: boolean
    hasFormula?: boolean
    explanationPreview: string
  }[]
}

interface FileMeta {
  slug: string
  exam: string
  stage: string
  year: string
  shift: string
  title: string
  sourceType: string
  answerKeyStatus: string
  contentVersion: string
}

interface QueuedFile {
  id: string
  file: File
  meta: FileMeta
  status: "idle" | "previewing" | "ready" | "error" | "saving" | "published" | "draft"
  preview: PreviewData | null
  error: string | null
  message: string | null
}

const EXAM_PRESETS = ["bpsc", "upsc", "ssc", "railway", "bank"]

function createEmptyMeta(): FileMeta {
  return {
    slug: "",
    exam: "",
    stage: "",
    year: "",
    shift: "",
    title: "",
    sourceType: "",
    answerKeyStatus: "",
    contentVersion: "",
  }
}

export function SolvedPapersStudioPanel() {
  const [papers, setPapers] = useState<SolvedPaperRow[]>([])
  const [tableMissing, setTableMissing] = useState(false)
  const [loadingList, setLoadingList] = useState(true)
  const [listError, setListError] = useState<string | null>(null)

  const [queue, setQueue] = useState<QueuedFile[]>([])
  const [batchBusy, setBatchBusy] = useState<"preview" | "publish" | null>(null)
  const [importingLegacy, setImportingLegacy] = useState(false)
  const [updatingSlug, setUpdatingSlug] = useState<string | null>(null)

  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const fetchPapers = useCallback(async () => {
    setLoadingList(true)
    setListError(null)
    try {
      const res = await fetch("/api/admin/pyqs/solved", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load solved papers")
      setPapers(Array.isArray(data.papers) ? data.papers : [])
      setTableMissing(Boolean(data.tableMissing))
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Failed to load solved papers")
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => {
    void fetchPapers()
  }, [fetchPapers])

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const next: QueuedFile[] = Array.from(fileList).map((file, idx) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
      file,
      meta: createEmptyMeta(),
      status: "idle",
      preview: null,
      error: null,
      message: null,
    }))
    setQueue((prev) => [...prev, ...next])
    setErrorMessage(null)
    setSuccessMessage(null)
  }

  const updateMeta = (id: string, key: keyof FileMeta, value: string) => {
    setQueue((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, meta: { ...item.meta, [key]: value }, status: "idle" } : item
      )
    )
  }

  const removeQueueItem = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id))
  }

  const buildFormData = (item: QueuedFile, action: "preview" | "draft" | "publish") => {
    const fd = new FormData()
    fd.append("file", item.file)
    fd.append("action", action)
    const entries = Object.entries(item.meta) as [keyof FileMeta, string][]
    for (const [k, v] of entries) {
      if (v.trim()) fd.append(k, v.trim())
    }
    return fd
  }

  const runItemAction = async (item: QueuedFile, action: "preview" | "draft" | "publish"): Promise<boolean> => {
    setQueue((prev) =>
      prev.map((q) =>
        q.id === item.id
          ? {
              ...q,
              status: action === "preview" ? "previewing" : "saving",
              error: null,
              message: null,
            }
          : q
      )
    )
    try {
      const res = await fetch("/api/admin/pyqs/solved", {
        method: "POST",
        body: buildFormData(item, action),
      })
      const data = await res.json()
      if (!res.ok && !data.preview) {
        throw new Error(data.error || `${action} failed`)
      }

      if (action === "preview") {
        const valid = Boolean(data.preview?.validation?.valid)
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: valid ? "ready" : "error",
                  preview: data.preview || null,
                  error: valid
                    ? null
                    : `${data.preview?.validation?.errors?.length || 0} validation error(s). Fix before publishing.`,
                  message: valid
                    ? `Valid (${data.preview.validation.stats.questionCount} Qs, ${data.preview.meta.sectionsCount || 1} section(s)).`
                    : null,
                }
              : q
          )
        )
        return valid
      }

      if (!res.ok) {
        throw new Error(data.error || `${action} failed`)
      }

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                status: action === "publish" ? "published" : "draft",
                preview: data.preview || q.preview,
                error: null,
                message:
                  action === "publish"
                    ? `Published ${data.record?.slug} — live on /pyqs, /${data.record?.exam || "pyqs"}, and sitemap.`
                    : `Saved ${data.record?.slug} as ${data.record?.status || "DRAFT"}.`,
              }
            : q
        )
      )
      return true
    } catch (err) {
      const msg = err instanceof Error ? err.message : `${action} failed`
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: "error", error: msg } : q))
      )
      return false
    }
  }

  const handleBatchPreview = async () => {
    setBatchBusy("preview")
    setErrorMessage(null)
    setSuccessMessage(null)
    let validCount = 0
    for (const item of queue) {
      const ok = await runItemAction(item, "preview")
      if (ok) validCount++
    }
    setBatchBusy(null)
    setSuccessMessage(`Previewed ${queue.length} file(s): ${validCount} valid, ${queue.length - validCount} with errors.`)
  }

  const handleBatchPublish = async () => {
    setBatchBusy("publish")
    setErrorMessage(null)
    setSuccessMessage(null)
    const eligible = queue.filter((q) => q.status === "ready" || q.status === "idle")
    let published = 0
    for (const item of eligible) {
      const ok = await runItemAction(item, "publish")
      if (ok) published++
    }
    setBatchBusy(null)
    setSuccessMessage(`Published ${published}/${eligible.length} file(s) to R2 & DB.`)
    await fetchPapers()
  }

  const handleImportLegacy = async () => {
    setErrorMessage(null)
    setSuccessMessage(null)
    setImportingLegacy(true)
    try {
      const res = await fetch("/api/admin/pyqs/solved/import-legacy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publish: true }),
      })
      const data = await res.json()
      if (!res.ok && !Array.isArray(data.results)) {
        throw new Error(data.error || "Import failed")
      }
      const okCount = data.importedCount ?? 0
      const totalCount = data.totalCount ?? 5
      const failed = Array.isArray(data.results)
        ? data.results.filter((r: any) => r.status === "error")
        : []
      if (failed.length > 0) {
        setErrorMessage(
          `Imported ${okCount}/${totalCount}. Failed: ${failed
            .map((f: any) => `${f.slug} (${f.error})`)
            .join("; ")}`
        )
      } else {
        setSuccessMessage(`Imported and published all ${okCount} BPSC solved papers (67th–71st) to R2 & DB.`)
      }
      await fetchPapers()
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to import 67th–71st papers")
    } finally {
      setImportingLegacy(false)
    }
  }

  const handleStatusChange = async (slug: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED") => {
    setErrorMessage(null)
    setSuccessMessage(null)
    setUpdatingSlug(slug)
    try {
      const res = await fetch(`/api/admin/pyqs/solved/${encodeURIComponent(slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to update status")
      setSuccessMessage(`Updated ${slug} → ${status}. Routes revalidated.`)
      await fetchPapers()
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to update status")
    } finally {
      setUpdatingSlug(null)
    }
  }

  return (
    <section
      aria-labelledby="solved-papers-studio-heading"
      className="bg-card text-card-foreground border border-border rounded-2xl p-4 sm:p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-semibold">
              <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              SolvedPaper + R2 System
            </span>
          </div>
          <h2
            id="solved-papers-studio-heading"
            className="text-lg sm:text-xl font-bold text-foreground tracking-tight"
          >
            Interactive Solved Papers (.md / JSON / Excel CSV)
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Upload one or many solved papers for any exam (BPSC, UPSC, SSC, Railway, Bank; any year, shift, or question count; English with optional Hindi, maths &amp; images). Published papers appear on{" "}
            <code className="font-mono text-xs">/pyqs</code>, <code className="font-mono text-xs">/bpsc</code>, and{" "}
            <code className="font-mono text-xs">/sitemap.xml</code> without code, push, or deploy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/api/admin/pyqs/solved/template?format=md"
            prefetch={false}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-muted px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            .md Template
          </Link>
          <Link
            href="/api/admin/pyqs/solved/template?format=csv"
            prefetch={false}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-muted px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            CSV Template
          </Link>

          <button
            type="button"
            onClick={handleImportLegacy}
            disabled={importingLegacy || tableMissing}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs sm:text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-opacity"
          >
            {importingLegacy ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            {importingLegacy ? "Importing 67th–71st..." : "Import 67th–71st"}
          </button>

          <button
            type="button"
            onClick={() => void fetchPapers()}
            disabled={loadingList}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-muted px-3 py-2 text-xs font-medium text-foreground hover:bg-muted/80 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Refresh solved papers list"
          >
            <RefreshCw className={`w-4 h-4 ${loadingList ? "animate-spin" : ""}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {tableMissing && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            The <code className="font-mono">SolvedPaper</code> table is not migrated on this database yet. Apply migrations before importing or publishing.
          </span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs sm:text-sm text-destructive"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span className="break-words">{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span className="break-words">{successMessage}</span>
        </div>
      )}

      {/* Multi-file drop/select bar */}
      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs sm:text-sm font-medium text-foreground hover:border-primary transition-colors">
            <UploadCloud className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>Add one or many .md / .json / .csv files</span>
            <input
              type="file"
              multiple
              accept=".md,.markdown,.json,.csv,text/markdown,application/json,text/csv"
              className="sr-only"
              onChange={(e) => {
                handleFilesSelected(e.target.files)
                e.currentTarget.value = ""
              }}
            />
          </label>

          {queue.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleBatchPreview()}
                disabled={Boolean(batchBusy)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
              >
                {batchBusy === "preview" ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                Preview All ({queue.length})
              </button>
              <button
                type="button"
                onClick={() => void handleBatchPublish()}
                disabled={Boolean(batchBusy) || tableMissing}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {batchBusy === "publish" ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Rocket className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                Publish All Valid
              </button>
            </div>
          )}
        </div>

        {/* Per-file editable queue */}
        {queue.length > 0 && (
          <div className="space-y-4">
            {queue.map((item) => (
              <div key={item.id} className="rounded-xl border border-border bg-background p-3 sm:p-4 space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-foreground truncate max-w-[260px] sm:max-w-md">
                        {item.file.name}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {(item.file.size / 1024).toFixed(1)} KB
                      </span>
                      {item.status === "ready" && (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          Valid
                        </span>
                      )}
                      {item.status === "published" && (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                          Published
                        </span>
                      )}
                      {item.status === "error" && (
                        <span className="rounded-full bg-destructive/15 px-2 py-0.5 text-[11px] font-semibold text-destructive">
                          Error
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void runItemAction(item, "preview")}
                      disabled={item.status === "previewing" || item.status === "saving"}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void runItemAction(item, "draft").then((ok) => ok && fetchPapers())
                      }}
                      disabled={tableMissing || item.status === "previewing" || item.status === "saving"}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-border bg-secondary px-2.5 text-xs font-semibold text-secondary-foreground hover:opacity-90 disabled:opacity-50"
                    >
                      <FileJson className="w-3.5 h-3.5" aria-hidden="true" />
                      Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void runItemAction(item, "publish").then((ok) => ok && fetchPapers())
                      }}
                      disabled={tableMissing || item.status === "previewing" || item.status === "saving"}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Rocket className="w-3.5 h-3.5" aria-hidden="true" />
                      Publish
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQueueItem(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-destructive hover:border-destructive/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Metadata overrides (optional for JSON/.md with frontmatter; useful for CSV/batch uploads) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                  <input
                    type="text"
                    value={item.meta.slug}
                    onChange={(e) => updateMeta(item.id, "slug", e.target.value)}
                    placeholder="Slug (optional)"
                    aria-label="Slug"
                    className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
                  />
                  <input
                    type="text"
                    list="pyq-exam-presets"
                    value={item.meta.exam}
                    onChange={(e) => updateMeta(item.id, "exam", e.target.value)}
                    placeholder="Exam (bpsc, ssc...)"
                    aria-label="Exam"
                    className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
                  />
                  <input
                    type="text"
                    value={item.meta.stage}
                    onChange={(e) => updateMeta(item.id, "stage", e.target.value)}
                    placeholder="Stage (PRELIMS/MAINS)"
                    aria-label="Stage"
                    className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
                  />
                  <input
                    type="number"
                    value={item.meta.year}
                    onChange={(e) => updateMeta(item.id, "year", e.target.value)}
                    placeholder="Year"
                    aria-label="Year"
                    className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
                  />
                  <input
                    type="text"
                    value={item.meta.shift}
                    onChange={(e) => updateMeta(item.id, "shift", e.target.value)}
                    placeholder="Shift (optional)"
                    aria-label="Shift"
                    className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={item.meta.title}
                    onChange={(e) => updateMeta(item.id, "title", e.target.value)}
                    placeholder="Title (optional override)"
                    aria-label="Title"
                    className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground sm:col-span-2 lg:col-span-1"
                  />
                  <select
                    value={item.meta.sourceType}
                    onChange={(e) => updateMeta(item.id, "sourceType", e.target.value)}
                    aria-label="Source Type"
                    className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
                  >
                    <option value="">Source (from file)</option>
                    <option value="OFFICIAL">OFFICIAL</option>
                    <option value="MEMORY_BASED">MEMORY_BASED</option>
                  </select>
                  <select
                    value={item.meta.answerKeyStatus}
                    onChange={(e) => updateMeta(item.id, "answerKeyStatus", e.target.value)}
                    aria-label="Answer Key Status"
                    className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
                  >
                    <option value="">Key Status (from file)</option>
                    <option value="FINAL">FINAL</option>
                    <option value="PROVISIONAL">PROVISIONAL</option>
                    <option value="UNOFFICIAL">UNOFFICIAL</option>
                    <option value="PENDING">PENDING</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={item.meta.contentVersion}
                    onChange={(e) => updateMeta(item.id, "contentVersion", e.target.value)}
                    placeholder="Version (default 1)"
                    aria-label="Content Version"
                    className="min-h-[40px] rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
                  />
                </div>

                {item.error && (
                  <p className="text-xs text-destructive font-medium break-words">{item.error}</p>
                )}
                {item.message && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium break-words">{item.message}</p>
                )}

                {item.preview && (
                  <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-foreground break-all">
                        {item.preview.meta.title || item.preview.meta.slug} ({item.preview.meta.exam.toUpperCase()}{" "}
                        {item.preview.meta.year}
                        {item.preview.meta.shift ? ` · ${item.preview.meta.shift}` : ""})
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {item.preview.validation.stats.questionCount} Qs ·{" "}
                        {item.preview.validation.stats.hasCompleteHindi ? "EN+HI" : "EN"}
                      </span>
                    </div>
                    {item.preview.validation.errors.length > 0 && (
                      <ul className="list-disc pl-5 text-xs text-destructive max-h-32 overflow-y-auto">
                        {item.preview.validation.errors.map((err, i) => (
                          <li key={i} className="break-words">{err}</li>
                        ))}
                      </ul>
                    )}
                    {item.preview.validation.warnings.length > 0 && (
                      <ul className="list-disc pl-5 text-xs text-amber-700 dark:text-amber-300 max-h-24 overflow-y-auto">
                        {item.preview.validation.warnings.slice(0, 8).map((w, i) => (
                          <li key={i} className="break-words">{w}</li>
                        ))}
                      </ul>
                    )}
                    {item.preview.sampleQuestions.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
                        {item.preview.sampleQuestions.map((q) => (
                          <div key={q.number} className="rounded-lg border border-border bg-background p-2.5 space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-bold text-foreground truncate">
                                Q{q.number}. {q.title}
                              </span>
                              <span className="flex items-center gap-1 shrink-0 text-muted-foreground">
                                {q.hasImage && <ImageIcon className="w-3 h-3" aria-label="Has image" />}
                                {q.hasFormula && <Sigma className="w-3 h-3" aria-label="Has formula" />}
                              </span>
                            </div>
                            <p className="text-[11px] text-muted-foreground line-clamp-2">{q.question}</p>
                            <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                              Ans: {q.isDeleted ? "DELETED" : q.correctAnswers.join(", ") || "Missing"} · {q.options.length} opts
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <datalist id="pyq-exam-presets">
          {EXAM_PRESETS.map((e) => (
            <option key={e} value={e} />
          ))}
        </datalist>
      </div>

      {/* Existing SolvedPaper DB rows */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Database SolvedPaper Records ({papers.length})
        </h3>
        {loadingList ? (
          <div className="flex items-center gap-2 py-4 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            Loading solved papers...
          </div>
        ) : listError ? (
          <p className="text-xs text-destructive py-2">{listError}</p>
        ) : papers.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3 rounded-xl border border-dashed border-border text-center">
            No <code className="font-mono">SolvedPaper</code> rows in the database yet. Click <strong>Import 67th–71st</strong> or upload <code className="font-mono">.md</code> / <code className="font-mono">.json</code> / <code className="font-mono">.csv</code> files above.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Paper</th>
                  <th className="px-3 py-2.5 font-semibold">Exam</th>
                  <th className="px-3 py-2.5 font-semibold">Qs</th>
                  <th className="px-3 py-2.5 font-semibold">Version</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {papers.map((p) => (
                  <tr key={p.slug} className="bg-card">
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-foreground">{p.shortTitle}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{p.slug}</div>
                    </td>
                    <td className="px-3 py-2.5 uppercase text-muted-foreground">{p.exam}</td>
                    <td className="px-3 py-2.5 text-foreground">{p.questionCount}</td>
                    <td className="px-3 py-2.5 text-muted-foreground font-mono">
                      v{p.contentVersion} ({p.languages.join("/")})
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          p.status === "PUBLISHED"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : p.status === "ARCHIVED"
                              ? "bg-muted text-muted-foreground"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.status !== "PUBLISHED" ? (
                          <button
                            type="button"
                            disabled={updatingSlug === p.slug}
                            onClick={() => void handleStatusChange(p.slug, "PUBLISHED")}
                            className="inline-flex min-h-[36px] items-center rounded-lg bg-emerald-600 px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {updatingSlug === p.slug ? "..." : "Publish"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={updatingSlug === p.slug}
                            onClick={() => void handleStatusChange(p.slug, "DRAFT")}
                            className="inline-flex min-h-[36px] items-center rounded-lg border border-border bg-muted px-2.5 text-[11px] font-medium text-foreground hover:bg-muted/80 disabled:opacity-50"
                          >
                            {updatingSlug === p.slug ? "..." : "Unpublish"}
                          </button>
                        )}
                        <Link
                          href={`/pyqs/${p.slug}`}
                          target="_blank"
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border px-2.5 text-[11px] font-medium text-foreground hover:bg-muted"
                        >
                          Open <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
