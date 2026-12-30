"use client"

import { createContext, useContext, useMemo, useState, type ReactNode } from "react"
import { useSession } from "next-auth/react"
import type { OptionLetter, SolvedOption } from "@/data/pyq-solved/types"
import { useMobileAuth } from "@/components/auth/MobileAuthContext"
import { buildDownloadCallbackUrl, triggerBrowserPdfDownload } from "@/lib/pdf/download-resume"
import { trackEvent } from "@/lib/analytics/events"
import {
  Download,
  Search,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  BookOpen,
  RotateCcw,
  Share2,
  Check,
  AlertTriangle,
  HelpCircle,
} from "lucide-react"

export interface SolvedPaperSectionChip {
  code: string
  title: string
  count: number
  start: number
  end: number
}

interface SolvedPaperContextValue {
  paperKey: string
  slug: string
  totalQuestions: number
  scorableTotal: number
  deletedCount: number
  correctByNumber: Record<number, OptionLetter | "DELETED">
  answers: Record<number, OptionLetter>
  attempted: number
  correct: number
  accuracy: number
  expandAll: boolean
  activeSection: string
  search: string
  selectOption: (num: number, letter: OptionLetter) => void
  resetOption: (num: number) => void
  resetAll: () => void
  toggleExpandAll: () => void
  setActiveSection: (code: string) => void
  setSearch: (val: string) => void
}

const SolvedPaperContext = createContext<SolvedPaperContextValue | null>(null)

function useSolvedPaper(): SolvedPaperContextValue {
  const ctx = useContext(SolvedPaperContext)
  if (!ctx) {
    throw new Error("useSolvedPaper must be used inside SolvedPaperProvider")
  }
  return ctx
}

export function SolvedPaperProvider({
  slug,
  paperKey,
  totalQuestions,
  deletedCount,
  correctByNumber,
  children,
}: {
  slug: string
  paperKey: string
  totalQuestions: number
  deletedCount: number
  correctByNumber: Record<number, OptionLetter | "DELETED">
  children: ReactNode
}) {
  const [answers, setAnswers] = useState<Record<number, OptionLetter>>({})
  const [expandAll, setExpandAll] = useState(true)
  const [activeSection, setActiveSectionState] = useState("ALL")
  const [search, setSearch] = useState("")

  const scorableTotal = totalQuestions - deletedCount

  const stats = useMemo(() => {
    let attempted = 0
    let correct = 0
    for (const [numStr, picked] of Object.entries(answers)) {
      const target = correctByNumber[Number(numStr)]
      if (!target || target === "DELETED") continue
      attempted += 1
      if (picked === target) correct += 1
    }
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0
    return { attempted, correct, accuracy }
  }, [answers, correctByNumber])

  const analyticsBase = useMemo(
    () => ({ feature: "pyqs", paper: paperKey, surface: "solved_paper" }),
    [paperKey]
  )

  const selectOption = (num: number, letter: OptionLetter) => {
    setAnswers((prev) => ({ ...prev, [num]: letter }))
    trackEvent("pyq_study_action", { ...analyticsBase, action: "select_option", detail: `q_${num}` })
  }

  const resetOption = (num: number) => {
    setAnswers((prev) => {
      const next = { ...prev }
      delete next[num]
      return next
    })
    trackEvent("pyq_study_action", { ...analyticsBase, action: "reset_option", detail: `q_${num}` })
  }

  const resetAll = () => {
    setAnswers({})
    trackEvent("pyq_study_action", { ...analyticsBase, action: "reset_all" })
  }

  const toggleExpandAll = () => {
    setExpandAll((prev) => {
      const next = !prev
      trackEvent("pyq_study_action", {
        ...analyticsBase,
        action: "toggle_mode",
        detail: next ? "solutions" : "self_test",
      })
      return next
    })
  }

  const setActiveSection = (code: string) => {
    setActiveSectionState(code)
    trackEvent("pyq_study_action", {
      ...analyticsBase,
      action: "filter_section",
      detail: code === "ALL" ? "all" : `section_${code}`.slice(0, 40),
    })
  }

  return (
    <SolvedPaperContext.Provider
      value={{
        paperKey,
        slug,
        totalQuestions,
        scorableTotal,
        deletedCount,
        correctByNumber,
        answers,
        attempted: stats.attempted,
        correct: stats.correct,
        accuracy: stats.accuracy,
        expandAll,
        activeSection,
        search,
        selectOption,
        resetOption,
        resetAll,
        toggleExpandAll,
        setActiveSection,
        setSearch,
      }}
    >
      {children}
    </SolvedPaperContext.Provider>
  )
}

export function SolvedPaperHeroActions({
  slug,
  setParam,
}: {
  slug: string
  setParam: string
}) {
  const { status: sessionStatus } = useSession()
  const { openMobileAuth } = useMobileAuth()
  const [copied, setCopied] = useState(false)
  const [shareError, setShareError] = useState(false)
  const [downloadError, setDownloadError] = useState<string | null>(null)
  const [isDownloading, setIsDownloading] = useState(false)

  const pdfDownloadUrl = `/api/pyqs/solved/${encodeURIComponent(slug)}/pdf${setParam}`
  const pdfFileName = `${slug}.pdf`

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setShareError(false)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setShareError(true)
      setTimeout(() => setShareError(false), 2500)
    }
  }

  const handleDownloadPdf = async () => {
    setDownloadError(null)
    if (sessionStatus !== "authenticated") {
      const currentPath =
        typeof window !== "undefined"
          ? window.location.pathname + window.location.search
          : `/pyqs/${slug}`
      openMobileAuth({
        actionType: "download",
        callbackUrl: buildDownloadCallbackUrl(currentPath, pdfDownloadUrl, `/pyqs/${slug}`),
        onSuccess: () => {
          triggerBrowserPdfDownload(pdfDownloadUrl, pdfFileName)
        },
      })
      return
    }
    try {
      setIsDownloading(true)
      await triggerBrowserPdfDownload(pdfDownloadUrl, pdfFileName)
    } catch (err: any) {
      setDownloadError(err?.message || "Could not download PDF. Please try again.")
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5 print:hidden">
      <div className="flex flex-wrap items-center gap-2">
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
          disabled={isDownloading}
          data-testid="solved-paper-download-btn"
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-white text-[#0F2942] hover:bg-slate-100 disabled:opacity-70 text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>{isDownloading ? "Preparing…" : "Download PDF"}</span>
        </button>
      </div>
      {downloadError && (
        <p role="alert" className="text-[11px] font-semibold text-amber-200">
          {downloadError}
        </p>
      )}
    </div>
  )
}

export function SolvedPaperToolbar({
  sections,
}: {
  sections: SolvedPaperSectionChip[]
}) {
  const {
    totalQuestions,
    attempted,
    correct,
    accuracy,
    expandAll,
    activeSection,
    search,
    toggleExpandAll,
    setActiveSection,
    setSearch,
    resetAll,
  } = useSolvedPaper()
  const [jumpInput, setJumpInput] = useState("")

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault()
    const num = parseInt(jumpInput.trim(), 10)
    if (!Number.isFinite(num)) return
    setActiveSection("ALL")
    setSearch("")
    setTimeout(() => {
      document.getElementById(`q-${num}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 60)
  }

  return (
    <>
      {/* Non-sticky Search & Q# Jump on mobile */}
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
            placeholder="Search question or topic..."
            aria-label="Search questions"
            className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-input bg-card text-xs focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <form onSubmit={handleJump} className="flex items-center gap-1 shrink-0">
          <input
            type="number"
            min={1}
            max={totalQuestions}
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

      {/* Sticky Interactive Controls Bar */}
      <div className="sticky top-[56px] lg:top-[60px] z-20 rounded-none sm:rounded-2xl border-y border-x-0 sm:border border-border bg-card/95 backdrop-blur-md px-3 py-2 sm:p-3 sm:shadow-xs sm:space-y-2.5 print:hidden">
        <div className="hidden sm:flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search
              className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question, topic, or Q#..."
              aria-label="Search questions"
              className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <form onSubmit={handleJump} className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={totalQuestions}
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

          <button
            type="button"
            onClick={toggleExpandAll}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold text-foreground cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>{expandAll ? "Self-Test Mode" : "Expand All Solutions"}</span>
            {expandAll ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <div className="inline-flex items-center gap-2 px-3 min-h-[38px] rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>
              {correct}/{attempted}
              {attempted > 0 ? ` (${accuracy}%)` : ""}
            </span>
            {attempted > 0 && (
              <button
                type="button"
                onClick={resetAll}
                title="Reset all attempts"
                aria-label="Reset all attempts"
                className="text-emerald-700 dark:text-emerald-300 hover:opacity-75 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={toggleExpandAll}
            className="sm:hidden shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-border bg-background text-[11px] font-bold text-foreground cursor-pointer"
          >
            <BookOpen className="w-3 h-3 text-[#0F766E]" aria-hidden="true" />
            <span>{expandAll ? "Self-Test" : "Solutions"}</span>
          </button>

          <span className="sm:hidden shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" aria-hidden="true" />
            {correct}/{attempted}
          </span>

          <button
            type="button"
            onClick={() => setActiveSection("ALL")}
            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-colors cursor-pointer border ${
              activeSection === "ALL"
                ? "bg-[#0F2942] text-white border-transparent"
                : "bg-muted/60 text-foreground border-border hover:bg-muted"
            }`}
          >
            All ({totalQuestions})
          </button>
          {sections.map((sec) => (
            <button
              key={sec.code}
              type="button"
              onClick={() => setActiveSection(sec.code)}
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
            className="shrink-0 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 hover:bg-amber-100"
          >
            Answer Key
          </a>
        </div>
      </div>
    </>
  )
}

export function SolvedQuestionFilterItem({
  questionNumber,
  sectionCode,
  searchIndex,
  children,
}: {
  questionNumber: number
  sectionCode: string
  searchIndex: string
  children: ReactNode
}) {
  const { activeSection, search } = useSolvedPaper()
  const q = search.trim().toLowerCase()
  const matchSection = activeSection === "ALL" || activeSection === sectionCode
  const matchSearch = !q || String(questionNumber) === q || searchIndex.includes(q)
  const visible = matchSection && matchSearch

  return <div className={visible ? "space-y-3 sm:space-y-6" : "hidden print:block"}>{children}</div>
}

export function SolvedQuestionOptions({
  questionNumber,
  options,
  correctAnswer,
  isDeleted,
}: {
  questionNumber: number
  options: SolvedOption[]
  correctAnswer: OptionLetter | "DELETED"
  isDeleted?: boolean
}) {
  const { answers, selectOption, resetOption } = useSolvedPaper()
  const selectedOption = answers[questionNumber]
  const hasAttempted = Boolean(selectedOption)

  if (options.length === 0) return null

  return (
    <div className="space-y-2.5">
      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        role="group"
        aria-label={`Options for Question ${questionNumber}`}
      >
        {options.map((opt) => {
          const isSelected = selectedOption === opt.letter
          const isCorrectOpt = !isDeleted && opt.letter === correctAnswer
          let btnClasses =
            "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 hover:border-[#0F766E] hover:bg-teal-50/40 dark:hover:bg-teal-950/20 text-slate-800 dark:text-slate-100"

          if (isDeleted) {
            btnClasses = isSelected
              ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100"
              : "border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200"
          } else if (hasAttempted) {
            if (isCorrectOpt) {
              btnClasses =
                "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold ring-1 ring-emerald-500/30"
            } else if (isSelected) {
              btnClasses =
                "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100 font-semibold"
            } else {
              btnClasses =
                "border-slate-200/70 dark:border-slate-800 text-slate-500 dark:text-slate-400 opacity-80"
            }
          }

          return (
            <button
              key={opt.letter}
              type="button"
              onClick={() => selectOption(questionNumber, opt.letter)}
              className={`w-full flex items-start justify-between gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-xl border text-left text-xs sm:text-[13.5px] leading-snug transition-all cursor-pointer print:border-slate-300 print:bg-white print:text-slate-900 print:min-h-0 ${btnClasses}`}
            >
              <div className="flex items-start gap-2 min-w-0">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-extrabold shrink-0 mt-0.5 ${
                    hasAttempted && isCorrectOpt
                      ? "bg-emerald-600 text-white"
                      : hasAttempted && isSelected && !isCorrectOpt && !isDeleted
                        ? "bg-rose-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-[#0F2942] dark:text-sky-200"
                  }`}
                >
                  {opt.letter}
                </span>
                <span className="break-words">{opt.text}</span>
              </div>
              {hasAttempted && !isDeleted && (
                <span className="shrink-0 mt-0.5 print:hidden">
                  {isCorrectOpt && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  )}
                  {isSelected && !isCorrectOpt && (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  )}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {hasAttempted && (
        <div className="flex items-center justify-between gap-2 text-xs print:hidden">
          {isDeleted ? (
            <span className="inline-flex items-center gap-1 font-semibold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              Deleted question — excluded from scoring.
            </span>
          ) : selectedOption === correctAnswer ? (
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Correct!
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-bold text-rose-700 dark:text-rose-400">
              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Not quite — check the solution below.
            </span>
          )}
          <button
            type="button"
            onClick={() => resetOption(questionNumber)}
            className="inline-flex items-center gap-1 font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      )}
    </div>
  )
}

export function SolvedQuestionSolutionToggle({
  questionNumber,
  children,
}: {
  questionNumber: number
  children: ReactNode
}) {
  const { expandAll, answers } = useSolvedPaper()
  const [localExpanded, setLocalExpanded] = useState(false)
  const isRevealed = expandAll || localExpanded || Boolean(answers[questionNumber])

  return (
    <div className="space-y-3">
      <div className="flex justify-end print:hidden">
        <button
          type="button"
          onClick={() => setLocalExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
          <span>{isRevealed ? "Hide Detailed Solution" : "Show Detailed Solution"}</span>
          {isRevealed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>
      <div className={isRevealed ? "block" : "hidden print:block"}>{children}</div>
    </div>
  )
}

export function SolvedProbableMcqInteractive({
  question,
  options,
  correctLetter,
  explanation,
}: {
  question: string
  options: SolvedOption[]
  correctLetter: OptionLetter
  explanation: string
}) {
  const [choice, setChoice] = useState<OptionLetter | null>(null)

  return (
    <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 p-3.5 sm:p-4 space-y-2.5 break-inside-avoid">
      <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
        Probable BPSC MCQ
      </p>
      <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
        {question}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {options.map((opt) => {
          const picked = choice === opt.letter
          const isAns = opt.letter === correctLetter
          let cls =
            "border-indigo-200/80 dark:border-indigo-800/60 bg-white dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 hover:border-indigo-400"
          if (choice) {
            if (isAns) cls = "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold"
            else if (picked) cls = "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100"
          }
          return (
            <button
              key={opt.letter}
              type="button"
              onClick={() => setChoice(opt.letter)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-left text-xs leading-snug cursor-pointer ${cls}`}
            >
              <strong className="mr-1.5">({opt.letter})</strong>
              {opt.text}
            </button>
          )
        })}
      </div>
      {choice && (
        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed pt-1">
          <strong className="text-emerald-700 dark:text-emerald-400">Ans ({correctLetter}):</strong>{" "}
          {explanation}
        </p>
      )}
    </div>
  )
}

export function SolvedPaperPalette({
  questionNumbers,
}: {
  questionNumbers: number[]
}) {
  const { answers, correctByNumber } = useSolvedPaper()

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
          Question Palette
        </span>
        <span className="text-[11px] font-semibold text-muted-foreground">
          1–{questionNumbers.length}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {questionNumbers.map((num) => {
          const picked = answers[num]
          const ans = correctByNumber[num]
          let cls = "bg-muted/70 text-foreground border-border hover:border-[#0F766E]"
          if (ans === "DELETED") {
            cls =
              "bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-700"
          } else if (picked && picked === ans) {
            cls = "bg-emerald-600 text-white border-emerald-700"
          } else if (picked) {
            cls = "bg-rose-600 text-white border-rose-700"
          }
          return (
            <a
              key={num}
              href={`#q-${num}`}
              title={`Q${num}`}
              className={`h-8 rounded-lg border text-[11px] font-bold flex items-center justify-center transition-colors ${cls}`}
            >
              {num}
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
  )
}
