"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import type { OptionLetter, SolvedPaperMeta, SolvedQuestion } from "@/data/pyq-solved/types"
import type { SeriesPromo } from "@/lib/pyq/series-match"
import { PassBanner } from "@/components/test-series/PassBanner"
import { useMobileAuth } from "@/components/auth/MobileAuthContext"
import { buildDownloadCallbackUrl, downloadPdfWithErrorHandling } from "@/lib/pdf/download-resume"
import { trackEvent } from "@/lib/analytics/events"
import { SolvedQuestionCard } from "./SolvedQuestionCard"
import {
  Download,
  Search,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Zap,
  CheckCircle2,
  BookOpen,
  RotateCcw,
  Share2,
  Check,
  ListChecks,
  Sparkles,
  Ban,
  AlertTriangle,
  Target,
  GraduationCap,
} from "lucide-react"

interface SolvedPaperClientProps {
  meta: SolvedPaperMeta
  questions: SolvedQuestion[]
  sections: { code: string; title: string; count: number; start: number; end: number }[]
  highPriorityRevision?: { group: string; items: { q: string; a: string }[] }[]
  series?: SeriesPromo | null
}

export function SolvedPaperClient({
  meta,
  questions,
  sections,
  highPriorityRevision = [],
  series,
}: SolvedPaperClientProps) {
  const { status: sessionStatus } = useSession()
  const { openMobileAuth } = useMobileAuth()
  const [search, setSearch] = useState("")
  const [activeSection, setActiveSection] = useState<string>("ALL")
  const [expandAll, setExpandAll] = useState(true)
  const [answers, setAnswers] = useState<Record<number, OptionLetter>>({})
  const [jumpInput, setJumpInput] = useState("")
  const [copied, setCopied] = useState(false)
  const [shareError, setShareError] = useState(false)
  const [downloadBusy, setDownloadBusy] = useState(false)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  const is68thPaper = meta.slug.includes("68th")
  const is69thPaper = meta.slug.includes("69th")
  const is70thPaper = meta.slug.includes("70th")
  const siblingPaperHref = is68thPaper
    ? "/pyqs/69th-bpsc-prelims-solved"
    : is69thPaper
      ? "/pyqs/70th-bpsc-prelims-solved"
      : is70thPaper
        ? "/pyqs/71st-bpsc-prelims-solved"
        : "/pyqs/70th-bpsc-prelims-solved"
  const siblingPaperLabel = is68thPaper
    ? "69th BPSC Solved Paper"
    : is69thPaper
      ? "70th BPSC Solved Paper"
      : is70thPaper
        ? "71st BPSC Solved Paper"
        : "70th BPSC Solved Paper"
  const practiceSetBase = is70thPaper ? "70th-bpsc-prelims" : "71st-bpsc-prelims"
  const analyticsBase = {
    feature: "pyqs",
    paper: is68thPaper ? "68th" : is69thPaper ? "69th" : is70thPaper ? "70th" : "71st",
    surface: "solved_paper",
  }
  const trackAction = (action: string, detail?: string) => {
    trackEvent("pyq_study_action", {
      ...analyticsBase,
      action,
      ...(detail ? { detail } : {}),
    })
  }

  const filteredQuestions = useMemo(() => {
    const q = search.trim().toLowerCase()
    return questions.filter((item) => {
      const matchSection = activeSection === "ALL" || item.sectionCode === activeSection
      if (!matchSection) return false
      if (!q) return true
      return (
        String(item.number) === q ||
        item.title.toLowerCase().includes(q) ||
        item.questionText.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q) ||
        item.quickRevTopic.toLowerCase().includes(q)
      )
    })
  }, [questions, activeSection, search])

  const stats = useMemo(() => {
    let attempted = 0
    let correct = 0
    let deletedCount = 0
    for (const q of questions) {
      if (q.isDeleted) {
        deletedCount += 1
        continue
      }
      const picked = answers[q.number]
      if (picked) {
        attempted += 1
        if (picked === q.correctAnswer) correct += 1
      }
    }
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0
    return {
      attempted,
      correct,
      accuracy,
      scorableTotal: questions.length - deletedCount,
      deletedCount,
    }
  }, [questions, answers])

  const handleSelectOption = (num: number, letter: OptionLetter) => {
    setAnswers((prev) => ({ ...prev, [num]: letter }))
  }

  const handleResetOption = (num: number) => {
    setAnswers((prev) => {
      const next = { ...prev }
      delete next[num]
      return next
    })
  }

  const handleResetAll = () => {
    setAnswers({})
  }

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault()
    const num = parseInt(jumpInput.trim(), 10)
    const isValid = Number.isFinite(num)
    trackAction("jump", isValid ? "valid" : "invalid")
    if (!isValid) return
    setActiveSection("ALL")
    setSearch("")
    setTimeout(() => {
      document.getElementById(`q-${num}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 60)
  }

  const handleToggleMode = () => {
    const next = !expandAll
    setExpandAll(next)
    trackAction("toggle_mode", next ? "solutions" : "self_test")
  }

  const handleSelectSection = (code: string) => {
    setActiveSection(code)
    trackAction("filter_section", code === "ALL" ? "all" : `section_${code}`.slice(0, 40))
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      trackAction("search", search.trim() ? "with_query" : "empty")
    }
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setShareError(false)
      trackAction("share", "copied")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setShareError(true)
      trackAction("share", "failed")
      setTimeout(() => setShareError(false), 2500)
    }
  }

  const paperKey = meta.slug.includes("67th")
    ? "67th"
    : meta.slug.includes("68th")
      ? "68th"
      : meta.slug.includes("69th")
        ? "69th"
        : meta.slug.includes("70th")
          ? "70th"
          : "71st"
  const inlinePromos = useMemo(() => {
    const ietPromo = {
      key: "iet",
      href: "/iet",
      badge: "IET Practice · aspirantbook.com/iet",
      title: "First Ever Elimination Technique Engine (IET)",
      subtitle: "Adaptive elimination drills, instant explanations & exam readiness · aspirantbook.com/iet",
      cta: "Try IET",
      Icon: Target,
    }
    const testSeriesPromo = {
      key: "test-series",
      href: "/test-series",
      badge: "Test Series · aspirantbook.com/test-series",
      title: series ? series.title : "BPSC PYQ Test Series",
      subtitle: series
        ? `${series.totalTests} Total Tests · ${series.freeTests} Free Tests · aspirantbook.com/test-series`
        : "Full-length mock tests & CBT practice for BPSC aspirants · aspirantbook.com/test-series",
      cta: "Start Now",
      Icon: Zap,
    }
    const booksPromo = {
      key: "books",
      href: "/books",
      badge: "Books & Notes · aspirantbook.com/books",
      title: "Books for BPSC Preparation",
      subtitle: "Curated study books, Bihar Special notes & revision guides · aspirantbook.com/books",
      cta: "Explore Books",
      Icon: BookOpen,
    }
    const tutorialsPromo = {
      key: "tutorials",
      href: "/tutorials",
      badge: "Tutorials · aspirantbook.com/tutorials",
      title: "Structured BPSC Tutorials",
      subtitle: "Topic-wise lessons, flowcharts & quick revision chapters · aspirantbook.com/tutorials",
      cta: "Start Learning",
      Icon: GraduationCap,
    }
    if (paperKey === "68th") {
      // Strictly alternating after every 10 questions: IET -> Test Series -> Books
      return [ietPromo, testSeriesPromo, booksPromo]
    }
    return [testSeriesPromo, booksPromo, ietPromo, tutorialsPromo]
  }, [series, paperKey])

  const setParam =
    paperKey === "68th"
      ? "?set=b"
      : paperKey === "69th"
        ? "?set=a"
        : paperKey === "71st"
          ? "?set=h"
          : ""
  const pdfDownloadUrl = `/api/pyqs/solved/${encodeURIComponent(meta.slug)}/pdf${setParam}`
  const pdfFileName = `${meta.slug}.pdf`

  const openLoginForDownload = () => {
    const currentPath =
      typeof window !== "undefined"
        ? window.location.pathname + window.location.search
        : `/pyqs/${meta.slug}`
    openMobileAuth({
      actionType: "download",
      callbackUrl: buildDownloadCallbackUrl(currentPath, pdfDownloadUrl, `/pyqs/${meta.slug}`),
      onSuccess: () => {
        void startPdfDownload()
      },
    })
  }

  const startPdfDownload = async () => {
    setDownloadBusy(true)
    setDownloadError(null)
    const res = await downloadPdfWithErrorHandling(pdfDownloadUrl, pdfFileName)
    setDownloadBusy(false)
    if (!res.ok) {
      if (res.reason === "auth_required") {
        openLoginForDownload()
        return
      }
      setDownloadError(res.message)
    }
  }

  const handleDownloadPdf = () => {
    setDownloadError(null)
    // Wait while NextAuth resolves the session; never treat loading as guest.
    if (sessionStatus === "loading") return
    trackAction("print")
    if (sessionStatus !== "authenticated") {
      openLoginForDownload()
      return
    }
    void startPdfDownload()
  }

  // Group filtered questions by section so section headers render cleanly
  const groupedSections = useMemo(() => {
    const groups: { code: string; title: string; items: SolvedQuestion[] }[] = []
    for (const q of filteredQuestions) {
      const last = groups[groups.length - 1]
      if (last && last.code === q.sectionCode) {
        last.items.push(q)
      } else {
        groups.push({ code: q.sectionCode, title: q.section, items: [q] })
      }
    }
    return groups
  }, [filteredQuestions])

  return (
    <div className="-mx-4 sm:mx-0 max-w-7xl px-0 sm:px-2 lg:px-0 py-2 sm:py-4 pb-28 lg:pb-14 space-y-4 sm:space-y-6 solved-paper-root">
      {/* Print-only A4 Portrait Editorial Stylesheet */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @page {
              size: A4 portrait;
              margin: 14mm 12mm 16mm 12mm;
            }
            @media screen {
              /* Off-screen question cards skip layout/paint until scrolled near,
                 while staying in the DOM for crawling, search and print. */
              .solved-paper-root article {
                content-visibility: auto;
                contain-intrinsic-size: auto 520px;
              }
            }
            @media print {
              body {
                background: #ffffff !important;
                color: #111827 !important;
              }
              header,
              nav,
              aside,
              footer,
              [data-testid="mobile-bottom-nav"],
              .print\\:hidden {
                display: none !important;
              }
              .solved-paper-root {
                max-width: 100% !important;
                padding: 0 !important;
                margin: 0 !important;
              }
              table {
                border-collapse: collapse !important;
                width: 100% !important;
              }
              thead {
                display: table-header-group !important;
              }
              tr {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              h2, h3, h4 {
                break-after: avoid !important;
                page-break-after: avoid !important;
              }
              .print-footer-note {
                display: block !important;
                margin-top: 24px;
                padding-top: 8px;
                border-top: 1px solid #cbd5e1;
                font-size: 8.5pt;
                color: #475569;
                text-align: center;
              }
            }
          `,
        }}
      />

      {/* Breadcrumb (hidden in print) */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground px-3.5 sm:px-0 print:hidden"
      >
        <Link href="/pyqs" className="inline-flex items-center gap-1 hover:text-foreground font-medium">
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Previous Year Papers</span>
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/bpsc" className="hover:text-foreground font-medium">
          BPSC Hub
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground font-semibold truncate">{meta.shortTitle}</span>
      </nav>

      {/* Crawlable cross-links to BPSC hub, sibling paper and practice sets */}
      <nav
        aria-label="Related BPSC resources"
        className="flex flex-wrap items-center gap-2 px-3.5 sm:px-0 print:hidden"
      >
        <Link
          href="/bpsc"
          data-track="nav_click"
          data-track-item="bpsc_hub"
          data-track-feature="pyqs"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          BPSC Preparation Hub
        </Link>
        <Link
          href={siblingPaperHref}
          data-track="nav_click"
          data-track-item="sibling_paper"
          data-track-feature="pyqs"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {siblingPaperLabel}
        </Link>
        <Link
          href={`/question-answer/${practiceSetBase}/set-1`}
          data-track="nav_click"
          data-track-item="practice_set_1"
          data-track-feature="pyqs"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Practice Set 1
        </Link>
        <Link
          href="/question-answer/bpsc"
          data-track="nav_click"
          data-track-item="bpsc_qna"
          data-track-feature="pyqs"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          BPSC Q&amp;A
        </Link>
      </nav>

      {/* Editorial Hero Header (navy + teal + gold accent) */}
      <section className="rounded-none sm:rounded-2xl bg-gradient-to-br from-[#0F2942] via-[#133A5A] to-[#0F766E] text-white px-3.5 py-5 sm:p-8 shadow-sm sm:shadow-md space-y-4 sm:space-y-5 print:bg-none print:bg-white print:text-[#0F2942] print:border-2 print:border-[#0F2942] print:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/15 border border-white/25 print:bg-slate-100 print:text-[#0F2942] print:border-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 print:text-[#B45309]" aria-hidden="true" />
              {meta.examName} · {meta.stage}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-100 border border-amber-300/30 print:bg-amber-50 print:text-amber-900 print:border-amber-300">
              {questions.length} / {meta.totalTargetQuestions} Questions Loaded (Batch {meta.batchesLoaded.join(", ")})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handleShare}
              aria-label={shareError ? "Copy failed, try again" : copied ? "Link copied" : "Share this paper"}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{shareError ? "Copy failed" : copied ? "Copied!" : "Share"}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={sessionStatus === "loading" || downloadBusy}
              data-testid="solved-paper-print-btn"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-white text-[#0F2942] hover:bg-slate-100 disabled:opacity-70 disabled:cursor-wait text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                {sessionStatus === "loading"
                  ? "Checking session..."
                  : downloadBusy
                    ? "Preparing PDF..."
                    : "Download Solution PDF"}
              </span>
            </button>
          </div>
        </div>
        {downloadError && (
          <div
            role="alert"
            data-testid="solved-paper-download-error"
            className="rounded-xl bg-red-500/20 border border-red-200/40 px-3 py-2 text-xs sm:text-sm font-semibold text-white flex items-center justify-between gap-2 print:hidden"
          >
            <span>{downloadError}</span>
            <button
              type="button"
              onClick={() => setDownloadError(null)}
              className="text-xs underline shrink-0 cursor-pointer"
              aria-label="Dismiss download error"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="space-y-2 max-w-4xl">
          <h1 className="text-xl sm:text-3xl font-black tracking-tight leading-tight">
            {meta.title}
          </h1>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed print:text-slate-700">
            {meta.subtitle}
          </p>
        </div>

        {/* Summary pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/15 print:border-slate-300">
          <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] uppercase tracking-wider text-white/75 block print:text-slate-500">
              Loaded Questions
            </span>
            <span className="text-base sm:text-lg font-black">{questions.length}</span>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] uppercase tracking-wider text-white/75 block print:text-slate-500">
              Scorable
            </span>
            <span className="text-base sm:text-lg font-black">{stats.scorableTotal}</span>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] uppercase tracking-wider text-white/75 block print:text-slate-500">
              Deleted by BPSC
            </span>
            <span className="text-base sm:text-lg font-black text-amber-200 print:text-amber-700">
              {stats.deletedCount}
            </span>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] uppercase tracking-wider text-white/75 block print:text-slate-500">
              Sections
            </span>
            <span className="text-base sm:text-lg font-black">{sections.length}</span>
          </div>
        </div>
      </section>

      {/* Non-sticky Search & Q# Jump on mobile (scrolls away for maximum reading area) */}
      <div className="px-3.5 sm:hidden flex items-center gap-2 print:hidden">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search question or topic..."
            aria-label="Search questions"
            className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-input bg-card text-xs focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <form onSubmit={handleJump} className="flex items-center gap-1 shrink-0">
          <input
            type="number"
            min={1}
            max={150}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            placeholder="Q#"
            aria-label="Jump to question number"
            className="w-14 min-h-[40px] px-2 rounded-xl border border-input bg-card text-xs font-semibold text-center focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="submit"
            className="min-h-[40px] px-3 rounded-xl border border-border bg-muted text-xs font-bold text-foreground cursor-pointer"
          >
            Go
          </button>
        </form>
      </div>

      {/* Sticky Interactive Controls Bar — compact single row on mobile (~46px), full toolbar on sm:+ */}
      <div className="sticky top-[56px] lg:top-[60px] z-20 rounded-none sm:rounded-2xl border-y border-x-0 sm:border border-border bg-card/95 backdrop-blur-md px-3 py-2 sm:p-3 sm:shadow-xs sm:space-y-2.5 print:hidden">
        {/* Desktop/tablet top row */}
        <div className="hidden sm:flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px]">
            <Search
              className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search question, topic, or Q#..."
              aria-label="Search questions"
              className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Jump to Q# */}
          <form onSubmit={handleJump} className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={150}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder="Q#"
              aria-label="Jump to question number"
              className="w-16 min-h-[38px] px-2.5 rounded-xl border border-input bg-background text-xs font-semibold text-center focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="submit"
              className="min-h-[38px] px-3 rounded-xl border border-border bg-muted hover:bg-muted/80 text-xs font-bold text-foreground cursor-pointer"
            >
              Go
            </button>
          </form>

          {/* Expand / Collapse all */}
          <button
            type="button"
            onClick={handleToggleMode}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold text-foreground cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>{expandAll ? "Self-Test Mode" : "Expand All Solutions"}</span>
            {expandAll ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {/* Live score badge */}
          <div className="inline-flex items-center gap-2 px-3 min-h-[38px] rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>
              {stats.correct}/{stats.attempted}
              {stats.attempted > 0 ? ` (${stats.accuracy}%)` : ""}
            </span>
            {stats.attempted > 0 && (
              <button
                type="button"
                onClick={() => {
                  handleResetAll()
                  trackAction("reset_all")
                }}
                title="Reset all attempts"
                aria-label="Reset all attempts"
                className="text-emerald-700 dark:text-emerald-300 hover:opacity-75 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Single compact horizontal scroll strip on mobile (holds mode + score + sections) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={handleToggleMode}
            className="sm:hidden shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-border bg-background text-[11px] font-bold text-foreground cursor-pointer"
          >
            <BookOpen className="w-3 h-3 text-[#0F766E]" aria-hidden="true" />
            <span>{expandAll ? "Self-Test" : "Solutions"}</span>
          </button>

          <span className="sm:hidden shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" aria-hidden="true" />
            {stats.correct}/{stats.attempted}
          </span>

          <button
            type="button"
            onClick={() => handleSelectSection("ALL")}
            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-colors cursor-pointer border ${
              activeSection === "ALL"
                ? "bg-[#0F2942] text-white border-transparent"
                : "bg-muted/60 text-foreground border-border hover:bg-muted"
            }`}
          >
            All ({questions.length})
          </button>
          {sections.map((sec) => (
            <button
              key={sec.code}
              type="button"
              onClick={() => handleSelectSection(sec.code)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-colors cursor-pointer border ${
                activeSection === sec.code
                  ? "bg-[#0F766E] text-white border-transparent"
                  : "bg-muted/60 text-foreground border-border hover:bg-muted"
              }`}
            >
              Sec {sec.code} · Q{sec.start}–{sec.end}
            </button>
          ))}
          <a
            href="#quick-revision-key"
            data-track="nav_click"
            data-track-item="quick_revision_key"
            data-track-feature="pyqs"
            className="shrink-0 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 hover:bg-amber-100"
          >
            Answer Key
          </a>
        </div>
      </div>

      {/* Main Content + Sidebar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Main Column — All questions in one complete scrolling page */}
        <div className="lg:col-span-9 min-w-0 space-y-6 sm:space-y-8 print:col-span-12">
          {/* Batch progress banner */}
          {questions.length < meta.totalTargetQuestions && (
            <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-teal-950 dark:text-teal-100 print:hidden">
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                <span>
                  <strong>
                    {meta.batchesLoaded.length > 1
                      ? `Batches ${meta.batchesLoaded[0]}–${meta.batchesLoaded[meta.batchesLoaded.length - 1]}`
                      : `Batch ${meta.batchesLoaded[0] || 1}`}{" "}
                    loaded (Questions 1–{questions.length}).
                  </strong>{" "}
                  Remaining questions (Q{questions.length + 1}–{meta.totalTargetQuestions}) will appear in this same scrolling page as they are added.
                </span>
              </div>
            </div>
          )}

          {groupedSections.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-2">
              <p className="text-sm font-bold text-foreground">No matching questions found.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setActiveSection("ALL")
                  trackAction("reset_filters")
                }}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            groupedSections.map((group) => (
              <section key={group.code} className="space-y-3 sm:space-y-5">
                <div className="rounded-none sm:rounded-xl bg-[#0F2942] text-white px-3.5 sm:px-4 py-2.5 sm:py-3 border-l-4 sm:border-l-8 border-[#0F766E] break-after-avoid">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-teal-200">
                    Section {group.code}
                  </p>
                  <h2 className="text-base sm:text-xl font-black tracking-tight">
                    {group.title}
                  </h2>
                </div>

                <div className="space-y-3 sm:space-y-6">
                  {group.items.map((q) => {
                    const promo =
                      q.number % 10 === 0
                        ? inlinePromos[((q.number / 10) - 1) % inlinePromos.length]
                        : null
                    const PromoIcon = promo?.Icon
                    return (
                      <div key={q.number} className="space-y-3 sm:space-y-6">
                        <SolvedQuestionCard
                          question={q}
                          forceExpanded={expandAll}
                          selectedOption={answers[q.number]}
                          onSelectOption={handleSelectOption}
                          onResetOption={handleResetOption}
                          analytics={analyticsBase}
                        />
                        {promo && PromoIcon && (
                          <Link
                            href={promo.href}
                            data-testid={`solved-paper-promo-q${q.number}`}
                            data-track="promo_banner_click"
                            data-track-location={`after_q${q.number}`}
                            data-track-item={promo.key}
                            data-track-feature="pyqs"
                            className="block rounded-none sm:rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 text-white px-4 py-5 sm:px-7 sm:py-6 shadow-sm sm:shadow-md hover:shadow-lg transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring print:hidden"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="min-w-0 space-y-1.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                                  <PromoIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  {promo.badge}
                                </span>
                                <p className="text-lg sm:text-xl font-black tracking-tight leading-snug text-white">
                                  {promo.title}
                                </p>
                                <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                                  {promo.subtitle}
                                </p>
                              </div>
                              <span className="shrink-0 inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-white text-indigo-700 text-sm font-extrabold shadow-xs whitespace-nowrap">
                                {promo.cta}
                              </span>
                            </div>
                          </Link>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            ))
          )}

          {/* Recommended Test Series Promo Card (matching /question-answer) */}
          {series && (
            <Link
              href={`/test-series/${series.slug}`}
              data-track="test_series_click"
              data-track-location="solved_paper_mid"
              data-track-feature="pyqs"
              className="block rounded-none sm:rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 text-white px-4 py-5 sm:p-6 shadow-sm sm:shadow-md hover:shadow-lg transition-shadow print:hidden"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <p className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-white/20 rounded-full px-2.5 py-0.5">
                    <Zap className="h-3 w-3" aria-hidden="true" /> Recommended Test Series
                  </p>
                  <p className="text-base sm:text-lg font-black leading-snug">{series.title}</p>
                  <p className="text-xs text-white/85">
                    {series.totalTests} Total Tests · {series.freeTests} Free Tests · Practice BPSC Prelims in CBT mode
                  </p>
                </div>
                <span className="shrink-0 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-white text-indigo-700 text-sm font-black shadow-xs">
                  Start Now
                </span>
              </div>
            </Link>
          )}

          {/* Quick Revision Answer Key Table */}
          <section
            id="quick-revision-key"
            className="scroll-mt-28 sm:scroll-mt-32 rounded-none sm:rounded-2xl border-y border-x-0 sm:border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-3.5 py-4 sm:p-6 space-y-4 break-before-page"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E] dark:text-teal-400">
                  Quick Revision
                </p>
                <h2 className="text-lg sm:text-xl font-black text-[#0F2942] dark:text-sky-100">
                  Answer Key — Questions 1–{questions.length}
                </h2>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-300 dark:border-slate-700">
              <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                <thead className="bg-[#0F2942] text-white">
                  <tr>
                    <th className="px-3 py-2 font-bold w-14">Q.</th>
                    <th className="px-3 py-2 font-bold w-28">Correct Answer</th>
                    <th className="px-3 py-2 font-bold">Topic</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q, idx) => (
                    <tr
                      key={q.number}
                      className={`border-t border-slate-200 dark:border-slate-700 ${
                        q.isDeleted
                          ? "bg-amber-50/70 dark:bg-amber-950/30"
                          : idx % 2 === 1
                          ? "bg-slate-50/90 dark:bg-slate-800/50"
                          : "bg-white dark:bg-slate-900/40"
                      }`}
                    >
                      <td className="px-3 py-2 font-bold">
                        <a
                          href={`#q-${q.number}`}
                          className="text-[#0F2942] dark:text-sky-300 hover:underline"
                        >
                          {q.number}
                        </a>
                      </td>
                      <td className="px-3 py-2 font-extrabold">
                        {q.isDeleted ? (
                          <span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300">
                            <Ban className="w-3 h-3" aria-hidden="true" />
                            Deleted
                          </span>
                        ) : q.hasCaution ? (
                          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                            {q.correctAnswer}
                            {q.quickRevNote || "*"}
                            <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                          </span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            {q.correctAnswer}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-slate-800 dark:text-slate-200">
                        {q.quickRevTopic}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {meta.quickRevFootnotes.length > 0 && (
              <div className="space-y-1 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 pt-1">
                {meta.quickRevFootnotes.map((fn, i) => (
                  <p key={i}>{fn}</p>
                ))}
              </div>
            )}
          </section>

          {/* High-Priority Revision — BPSC Probable Questions */}
          {highPriorityRevision.length > 0 && (
            <section className="rounded-none sm:rounded-2xl border-y border-x-0 sm:border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-3.5 py-4 sm:p-6 space-y-4 sm:space-y-5 break-before-page">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309] dark:text-amber-400">
                  Final Rapid Review
                </p>
                <h2 className="text-lg sm:text-xl font-black text-[#0F2942] dark:text-sky-100">
                  High-Priority Revision — BPSC Probable Questions
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {highPriorityRevision.map((grp) => (
                  <div
                    key={grp.group}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2.5 break-inside-avoid"
                  >
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#0F2942] dark:text-sky-200 border-b border-slate-200 dark:border-slate-700 pb-1.5">
                      {grp.group}
                    </h3>
                    <ul className="space-y-2">
                      {grp.items.map((item, idx) => (
                        <li key={idx} className="text-xs sm:text-[13px] leading-snug space-y-0.5">
                          <p className="font-semibold text-slate-900 dark:text-white">{item.q}</p>
                          <p className="font-bold text-[#0F766E] dark:text-teal-300">
                            Ans: {item.a}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          <p className="hidden print-footer-note">
            AspirantBook · {meta.title} ·{" "}
            {paperKey === "68th"
              ? "Series B"
              : paperKey === "69th"
                ? "Series A"
                : paperKey === "71st"
                  ? "Set H"
                  : `${meta.year}`}{" "}
            · {meta.lastUpdated}
          </p>
        </div>

        {/* Sticky Desktop Sidebar (hidden in print) */}
        <aside className="hidden lg:block lg:col-span-3 space-y-5 print:hidden">
          <div className="lg:sticky lg:top-[172px] space-y-5">
            <PassBanner />

            {series && (
              <Link
                href={`/test-series/${series.slug}`}
                data-track="test_series_click"
                data-track-location="solved_paper_sidebar"
                data-track-feature="pyqs"
                className="block rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-600 to-teal-600 text-white p-4 space-y-2 shadow-sm hover:shadow-md transition-shadow"
              >
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                  <Zap className="w-3 h-3" aria-hidden="true" /> Test Series
                </span>
                <p className="text-sm font-black leading-snug">{series.title}</p>
                <p className="text-[11px] text-white/85">
                  {series.totalTests} Tests · {series.freeTests} Free
                </p>
                <span className="inline-flex items-center justify-center w-full min-h-[38px] rounded-xl bg-white text-indigo-700 text-xs font-extrabold">
                  Attempt Online
                </span>
              </Link>
            )}

            {/* Quick Question Palette */}
            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                  Question Palette
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  1–{questions.length}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {questions.map((q) => {
                  const picked = answers[q.number]
                  let cls =
                    "bg-muted/70 text-foreground border-border hover:border-[#0F766E]"
                  if (q.isDeleted) {
                    cls =
                      "bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-700"
                  } else if (picked === q.correctAnswer) {
                    cls = "bg-emerald-600 text-white border-emerald-700"
                  } else if (picked) {
                    cls = "bg-rose-600 text-white border-rose-700"
                  }
                  return (
                    <a
                      key={q.number}
                      href={`#q-${q.number}`}
                      title={`Q${q.number}: ${q.title}`}
                      className={`h-8 rounded-lg border text-[11px] font-bold flex items-center justify-center transition-colors ${cls}`}
                    >
                      {q.number}
                    </a>
                  )
                })}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground pt-1">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" /> Correct
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-rose-600" /> Wrong
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-300" /> Deleted
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
