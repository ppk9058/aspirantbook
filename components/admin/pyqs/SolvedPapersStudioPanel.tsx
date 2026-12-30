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
  FileJson,
  Loader2,
  RefreshCw,
  Rocket,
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
    title: string
    shortTitle: string
    subtitle: string
    sourceType: string
    answerKeyStatus: string
    contentVersion: number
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
    explanationPreview: string
  }[]
}

export function SolvedPapersStudioPanel() {
  const [papers, setPapers] = useState<SolvedPaperRow[]>([])
  const [tableMissing, setTableMissing] = useState(false)
  const [loadingList, setLoadingList] = useState(true)
  const [listError, setListError] = useState<string | null>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [mdSlug, setMdSlug] = useState("")
  const [mdTitle, setMdTitle] = useState("")
  const [mdExam, setMdExam] = useState("bpsc")
  const [mdYear, setMdYear] = useState(String(new Date().getFullYear()))
  const [mdStage, setMdStage] = useState("PRELIMS")

  const [preview, setPreview] = useState<PreviewData | null>(null)
  const [previewing, setPreviewing] = useState(false)
  const [submitting, setSubmitting] = useState<"draft" | "publish" | null>(null)
  const [importingLegacy, setImportingLegacy] = useState(false)
  const [updatingSlug, setUpdatingSlug] = useState<string | null>(null)

  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const isMarkdownFile = Boolean(
    selectedFile &&
      (selectedFile.name.toLowerCase().endsWith(".md") ||
        selectedFile.name.toLowerCase().endsWith(".markdown"))
  )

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

  const buildFormData = (action: "preview" | "draft" | "publish") => {
    if (!selectedFile) throw new Error("Choose a .json or .md solved paper file first.")
    const fd = new FormData()
    fd.append("file", selectedFile)
    fd.append("action", action)
    if (isMarkdownFile) {
      if (mdSlug.trim()) fd.append("slug", mdSlug.trim())
      if (mdTitle.trim()) fd.append("title", mdTitle.trim())
      if (mdExam.trim()) fd.append("exam", mdExam.trim())
      if (mdYear.trim()) fd.append("year", mdYear.trim())
      if (mdStage.trim()) fd.append("stage", mdStage.trim())
    }
    return fd
  }

  const handlePreview = async () => {
    setErrorMessage(null)
    setSuccessMessage(null)
    setPreviewing(true)
    try {
      const res = await fetch("/api/admin/pyqs/solved", {
        method: "POST",
        body: buildFormData("preview"),
      })
      const data = await res.json()
      if (!res.ok && !data.preview) {
        throw new Error(data.error || "Preview failed")
      }
      setPreview(data.preview || null)
      if (!data.preview?.validation?.valid) {
        setErrorMessage(`Validation found ${data.preview?.validation?.errors?.length || 0} error(s). Review below before publishing.`)
      } else {
        setSuccessMessage(`Validated "${data.preview.meta.title}" (${data.preview.validation.stats.questionCount} questions). Ready to publish.`)
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Preview failed")
    } finally {
      setPreviewing(false)
    }
  }

  const handleUpload = async (mode: "draft" | "publish") => {
    setErrorMessage(null)
    setSuccessMessage(null)
    setSubmitting(mode)
    try {
      const res = await fetch("/api/admin/pyqs/solved", {
        method: "POST",
        body: buildFormData(mode),
      })
      const data = await res.json()
      if (data.preview) setPreview(data.preview)
      if (!res.ok) throw new Error(data.error || "Upload failed")

      setSuccessMessage(
        mode === "publish"
          ? `Published "${data.record?.shortTitle || data.preview?.meta?.slug}" to R2 & DB. Live on /pyqs, /bpsc, and sitemap.`
          : `Saved "${data.record?.shortTitle || data.preview?.meta?.slug}" to R2 & DB as ${data.record?.status || "DRAFT"}.`
      )
      await fetchPapers()
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setSubmitting(null)
    }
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
            Interactive Solved Papers (JSON / Markdown)
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Upload 66th JSON or future <code className="font-mono text-xs">.md</code> solved papers, preview validation, publish straight to Cloudflare R2 + Postgres, or import legacy 67th–71st papers. Published papers go live on{" "}
            <code className="font-mono text-xs">/pyqs</code>, <code className="font-mono text-xs">/bpsc</code>, and{" "}
            <code className="font-mono text-xs">/sitemap.xml</code> without deploy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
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
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-muted px-3 py-2 text-xs sm:text-sm font-medium text-foreground hover:bg-muted/80 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Refresh solved papers list"
          >
            <RefreshCw className={`w-4 h-4 ${loadingList ? "animate-spin" : ""}`} aria-hidden="true" />
            <span className="hidden sm:inline">Refresh</span>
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

      {/* Upload + Preview + Publish form */}
      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs sm:text-sm font-medium text-foreground hover:border-primary transition-colors">
            <UploadCloud className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[260px] sm:max-w-xs">
              {selectedFile ? selectedFile.name : "Choose .json or .md solved paper"}
            </span>
            <input
              type="file"
              accept=".json,.md,.markdown,application/json,text/markdown"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0] || null
                setSelectedFile(file)
                setPreview(null)
                setErrorMessage(null)
                setSuccessMessage(null)
              }}
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePreview}
              disabled={!selectedFile || previewing || Boolean(submitting)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {previewing ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              Preview
            </button>

            <button
              type="button"
              onClick={() => void handleUpload("draft")}
              disabled={!selectedFile || Boolean(submitting) || previewing || tableMissing}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 py-2 text-xs sm:text-sm font-semibold text-secondary-foreground hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {submitting === "draft" ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <FileJson className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              Save Draft
            </button>

            <button
              type="button"
              onClick={() => void handleUpload("publish")}
              disabled={!selectedFile || Boolean(submitting) || previewing || tableMissing}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {submitting === "publish" ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Rocket className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              Publish
            </button>
          </div>
        </div>

        {/* Optional metadata overrides for .md files */}
        {isMarkdownFile && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-border">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-muted-foreground">Slug (optional)</span>
              <input
                type="text"
                value={mdSlug}
                onChange={(e) => setMdSlug(e.target.value)}
                placeholder="72nd-bpsc-prelims-solved"
                className="w-full min-h-[44px] rounded-lg border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-1 text-xs sm:col-span-2 lg:col-span-1">
              <span className="font-medium text-muted-foreground">Title (optional)</span>
              <input
                type="text"
                value={mdTitle}
                onChange={(e) => setMdTitle(e.target.value)}
                placeholder="72nd BPSC Prelims Solved"
                className="w-full min-h-[44px] rounded-lg border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-muted-foreground">Exam</span>
              <input
                type="text"
                value={mdExam}
                onChange={(e) => setMdExam(e.target.value)}
                placeholder="bpsc"
                className="w-full min-h-[44px] rounded-lg border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-muted-foreground">Stage</span>
              <select
                value={mdStage}
                onChange={(e) => setMdStage(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="PRELIMS">PRELIMS</option>
                <option value="MAINS">MAINS</option>
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-muted-foreground">Year</span>
              <input
                type="number"
                value={mdYear}
                onChange={(e) => setMdYear(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
          </div>
        )}
      </div>

      {/* Preview summary */}
      {preview && (
        <div className="rounded-xl border border-border bg-background p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-foreground">
                Preview: {preview.meta.title || preview.meta.slug}
              </h3>
              <p className="text-xs text-muted-foreground font-mono break-all">
                {preview.meta.slug} · {preview.meta.exam.toUpperCase()} {preview.meta.stage} {preview.meta.year} · v{preview.meta.contentVersion}
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                preview.validation.valid
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-destructive/15 text-destructive"
              }`}
            >
              {preview.validation.valid ? "Valid" : `${preview.validation.errors.length} error(s)`} ·{" "}
              {preview.validation.stats.questionCount} Qs
            </span>
          </div>

          {preview.validation.errors.length > 0 && (
            <ul className="list-disc pl-5 space-y-0.5 text-xs text-destructive max-h-40 overflow-y-auto">
              {preview.validation.errors.map((err, i) => (
                <li key={i} className="break-words">{err}</li>
              ))}
            </ul>
          )}

          {preview.validation.warnings.length > 0 && (
            <ul className="list-disc pl-5 space-y-0.5 text-xs text-amber-700 dark:text-amber-300 max-h-32 overflow-y-auto">
              {preview.validation.warnings.slice(0, 10).map((w, i) => (
                <li key={i} className="break-words">{w}</li>
              ))}
            </ul>
          )}

          {preview.sampleQuestions.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Sample Questions (first {preview.sampleQuestions.length})
              </p>
              {preview.sampleQuestions.map((q) => (
                <div key={q.number} className="rounded-lg border border-border bg-muted/30 p-3 space-y-1">
                  <p className="text-xs font-semibold text-foreground">
                    Q{q.number}. {q.title}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{q.question}</p>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                    Answer: {q.isDeleted ? "DELETED" : q.correctAnswers.join(", ") || "Missing"} · {q.options.length} options
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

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
            No <code className="font-mono">SolvedPaper</code> rows in the database yet. Click <strong>Import 67th–71st</strong> or upload a <code className="font-mono">.json</code> / <code className="font-mono">.md</code> paper above.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Paper</th>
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
                        {p.status !== "PUBLISHED" && (
                          <button
                            type="button"
                            disabled={updatingSlug === p.slug}
                            onClick={() => void handleStatusChange(p.slug, "PUBLISHED")}
                            className="inline-flex min-h-[36px] items-center rounded-lg bg-emerald-600 px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {updatingSlug === p.slug ? "..." : "Publish"}
                          </button>
                        )}
                        {p.status === "PUBLISHED" && (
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
