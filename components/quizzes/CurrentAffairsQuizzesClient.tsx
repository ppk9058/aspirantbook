"use client"

import React, { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useMobileAuth } from "@/components/auth/MobileAuthContext"
import { downloadPdfWithErrorHandling } from "@/lib/pdf/download-resume"
import {
  Sparkles,
  Search,
  Clock,
  FileQuestion,
  Award,
  Plus,
  Flame,
  CheckCircle2,
  Calendar,
  Languages,
  BookOpen,
  Filter,
  Download,
  Eye,
  FileText,
  AlertCircle,
  RefreshCw,
  X,
  ExternalLink,
  ChevronRight,
  Globe,
  Upload,
} from "lucide-react"
import { TestActionButton } from "@/components/test-series/TestActionButton"
import { useGoal } from "@/components/providers/GoalProvider"
import { GoalSelectorBar } from "@/components/goals/GoalSelectorBar"
import { applyQuizGoalFilter } from "@/lib/goals/goal-filters"
import { getQuizSlug } from "@/lib/current-affairs/slugs"
import { useBatchUserStatus } from "@/lib/exam/batched-user-status"
import { buildPdfReaderHref } from "@/lib/pdf/reader-href"
import { PageHeader } from "@/components/ui/redesign/PageHeader"
import { HubTabsStrip } from "@/components/ui/redesign/HubTabsStrip"
import { ChipScroller, chipClassName } from "@/components/ui/redesign/ChipScroller"
import { FilterSheet } from "@/components/ui/redesign/FilterSheet"
import { EmptyState } from "@/components/ui/redesign/EmptyState"

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

export interface CurrentAffairsPdfDoc {
  id: string
  title: string
  titleHi?: string | null
  month: number
  year: number
  pdfUrlEn?: string | null
  pdfUrlHi?: string | null
  fileSizeKbEn?: number | null
  fileSizeKbHi?: number | null
  status: string
  downloadCount: number
  createdAt: string | Date
}

interface QuizItem {
  id: string
  seriesId: string
  title: string
  titleHi?: string
  category: string
  testType?: string
  questions: number
  marks: number
  durationMinutes: number
  languages: string
  isFree: boolean
  attempts?: number
  isNew?: boolean
  isTeacherAuthored?: boolean
  month?: number | null
  year?: number | null
  tags?: string[]
}

interface Props {
  initialPdfs?: CurrentAffairsPdfDoc[]
  userRole?: string
  userId?: string
}

function formatKb(kb?: number | null) {
  if (!kb) return ""
  if (kb < 1024) return `${kb} KB`
  const mb = kb / 1024
  return `${mb.toFixed(1)} MB`
}

export default function CurrentAffairsQuizzesClient({
  initialPdfs = [],
  userRole,
  userId,
}: Props) {
  const { data: session, status: sessionStatus } = useSession()
  const { selectedGoal, selectedGoals, selectedGoalIds } = useGoal()
  const { openMobileAuth } = useMobileAuth()

  const effectiveRole = session?.user?.role || userRole
  const isTeacher = effectiveRole === "TEACHER"
  const isAdmin = effectiveRole === "ADMIN"
  const isTeacherOrAdmin = isTeacher || isAdmin
  const isSessionLoading = sessionStatus === "loading" && !userId
  const isGuest = !isSessionLoading && !session?.user && !userId
  const [pdfDownloadError, setPdfDownloadError] = useState<string | null>(null)

  // PDFs state
  const [pdfs, setPdfs] = useState<CurrentAffairsPdfDoc[]>(initialPdfs)
  const [pdfSearch, setPdfSearch] = useState("")
  const [pdfYear, setPdfYear] = useState<string>("ALL")
  const [pdfMonth, setPdfMonth] = useState<string>("ALL")
  const [pdfLang, setPdfLang] = useState<"ALL" | "EN" | "HI">("ALL")

  // Quizzes state
  const [dbQuizzes, setDbQuizzes] = useState<QuizItem[]>([])
  const [quizSearch, setQuizSearch] = useState("")
  const [activeQuizTab, setActiveQuizTab] = useState<"all" | "daily" | "weekly" | "special">("all")
  const [quizYear, setQuizYear] = useState<string>("ALL")
  const [quizMonth, setQuizMonth] = useState<string>("ALL")
  const [pdfFilterOpen, setPdfFilterOpen] = useState(false)
  const [quizFilterOpen, setQuizFilterOpen] = useState(false)

  // Single batched user status hook for all quiz cards (strictly per-user, zero cross-user cache)
  const quizIds = useMemo(() => dbQuizzes.map((t) => t.id), [dbQuizzes])
  const { statuses: userStatuses } = useBatchUserStatus(quizIds)

  // Loading & error states
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Deduplication refs for goals & list calls
  const prevGoalKeyRef = React.useRef<string | null>(null)
  const inFlightFetchRef = React.useRef<Promise<any> | null>(null)

  // Fetch quizzes with visible loading & error retry
  const fetchQuizzes = async () => {
    if (inFlightFetchRef.current) return inFlightFetchRef.current

    setIsLoading(true)
    setErrorMessage(null)
    const fetchPromise = (async () => {
      try {
        const res = await fetch("/api/exam/test/list?category=Current%20Affairs")
        if (!res.ok) {
          throw new Error(`Server returned status ${res.status}`)
        }
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          setDbQuizzes(
            json.data.map((t: any) => ({
              id: t.id,
              seriesId: t.seriesSlug || t.seriesId,
              title: t.title,
              titleHi: t.titleHi,
              category: t.category,
              testType: t.testType,
              questions: t.questions,
              marks: t.marks,
              durationMinutes: t.durationMinutes,
              languages: t.languages,
              isFree: t.isFree,
              attempts: t.attempts,
              month: t.month,
              year: t.year,
            }))
          )
        } else {
          setDbQuizzes([])
        }
      } catch (err: any) {
        console.error("Error fetching Current Affairs quizzes:", err)
        setErrorMessage("Unable to load Current Affairs quizzes at this moment.")
      } finally {
        setIsLoading(false)
        inFlightFetchRef.current = null
      }
    })()

    inFlightFetchRef.current = fetchPromise
    return fetchPromise
  }

  const currentGoalKey = selectedGoalIds.slice().sort().join(",")

  useEffect(() => {
    if (prevGoalKeyRef.current === currentGoalKey && dbQuizzes.length > 0) {
      return
    }
    prevGoalKeyRef.current = currentGoalKey
    fetchQuizzes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentGoalKey])

  // PDF download handling with guest login popup (OTP + Google) & auto-resume
  const handlePdfDownload = (doc: CurrentAffairsPdfDoc, lang: "en" | "hi") => {
    setPdfDownloadError(null)
    // Wait while NextAuth resolves the session; never treat loading as guest.
    if (isSessionLoading) return

    const downloadUrl = `/api/current-affairs/file/${doc.id}?lang=${lang}&download=1`
    const fileName = `${doc.title}_${lang.toUpperCase()}.pdf`

    const openLogin = () => {
      const currentPath =
        typeof window !== "undefined"
          ? window.location.pathname + window.location.search
          : "/current-affairs-quizzes"
      const callbackUrl = `${currentPath}${currentPath.includes("?") ? "&" : "?"}autoDownload=${encodeURIComponent(downloadUrl)}`
      openMobileAuth({
        actionType: "download",
        callbackUrl,
        onSuccess: startDownload,
      })
    }

    const startDownload = () => {
      void downloadPdfWithErrorHandling(downloadUrl, fileName).then((res) => {
        if (!res.ok) {
          if (res.reason === "auth_required") {
            openLogin()
            return
          }
          setPdfDownloadError(res.message)
          return
        }
        // Optimistically update local download count only when download succeeded
        setPdfs((prev) =>
          prev.map((p) => (p.id === doc.id ? { ...p, downloadCount: (p.downloadCount || 0) + 1 } : p))
        )
      })
    }

    if (isGuest) {
      openLogin()
      return
    }

    startDownload()
  }

  // "My Quiz History" click handling
  const handleMyQuizHistory = (e: React.MouseEvent) => {
    if (isGuest) {
      e.preventDefault()
      openMobileAuth({
        actionType: "login",
        callbackUrl: "/my-tests",
      })
    }
  }

  // Filtered PDFs
  const filteredPdfs = useMemo(() => {
    return pdfs.filter((p) => {
      if (pdfSearch.trim()) {
        const q = pdfSearch.toLowerCase()
        const titleMatch = p.title.toLowerCase().includes(q)
        const titleHiMatch = p.titleHi?.toLowerCase().includes(q)
        const monthName = MONTHS[p.month - 1]?.toLowerCase()
        if (!titleMatch && !titleHiMatch && !monthName?.includes(q)) return false
      }
      if (pdfYear !== "ALL" && p.year.toString() !== pdfYear) return false
      if (pdfMonth !== "ALL" && p.month.toString() !== pdfMonth) return false
      if (pdfLang === "EN" && !p.pdfUrlEn) return false
      if (pdfLang === "HI" && !p.pdfUrlHi) return false
      return true
    })
  }, [pdfs, pdfSearch, pdfYear, pdfMonth, pdfLang])

  // Extract unique PDF years
  const pdfYears = Array.from(new Set(pdfs.map((p) => p.year))).sort((a, b) => b - a)

  // Filtered Quizzes
  const filteredQuizzes = useMemo(() => {
    const goalFiltered =
      selectedGoalIds.length > 0 ? applyQuizGoalFilter(dbQuizzes, selectedGoalIds) : dbQuizzes

    return goalFiltered.filter((q) => {
      const matchesSearch =
        !quizSearch ||
        q.title.toLowerCase().includes(quizSearch.toLowerCase()) ||
        (q.titleHi && q.titleHi.includes(quizSearch))

      if (!matchesSearch) return false

      if (quizYear !== "ALL" && q.year && q.year.toString() !== quizYear) return false
      if (quizMonth !== "ALL" && q.month && q.month.toString() !== quizMonth) return false

      if (activeQuizTab === "daily") {
        return q.title.toLowerCase().includes("daily") || q.title.toLowerCase().includes("speed")
      }
      if (activeQuizTab === "weekly") {
        return q.title.toLowerCase().includes("weekly") || q.testType === "WEEKLY_QUIZ"
      }
      if (activeQuizTab === "special") {
        return (
          q.title.toLowerCase().includes("special") ||
          q.title.toLowerCase().includes("budget") ||
          q.title.toLowerCase().includes("bpsc")
        )
      }
      return true
    })
  }, [dbQuizzes, quizSearch, activeQuizTab, quizYear, quizMonth, selectedGoalIds])

  const uploadPdfHref = isTeacher ? "/teacher/current-affairs" : "/admin/current-affairs"
  const createQuizHref = isTeacher
    ? "/teacher/test-series/create?type=CURRENT_AFFAIRS"
    : "/admin/test-series/create?type=CURRENT_AFFAIRS"

  const hasPdfFilters = Boolean(pdfSearch.trim() || pdfYear !== "ALL" || pdfMonth !== "ALL" || pdfLang !== "ALL")
  const pdfFilterCount = (pdfYear !== "ALL" ? 1 : 0) + (pdfMonth !== "ALL" ? 1 : 0)
  const resetPdfFilters = () => {
    setPdfSearch("")
    setPdfYear("ALL")
    setPdfMonth("ALL")
    setPdfLang("ALL")
  }

  const hasQuizFilters = Boolean(quizSearch.trim() || quizYear !== "ALL" || quizMonth !== "ALL" || activeQuizTab !== "all")
  const quizFilterCount = (quizYear !== "ALL" ? 1 : 0) + (quizMonth !== "ALL" ? 1 : 0)
  const resetQuizFilters = () => {
    setActiveQuizTab("all")
    setQuizSearch("")
    setQuizYear("ALL")
    setQuizMonth("ALL")
  }

  const pdfFilterSelects = (mobile: boolean) => (
    <>
      <label className={mobile ? "block space-y-1.5" : "contents"}>
        {mobile && <span className="text-xs font-semibold text-muted-foreground">Year</span>}
        <select
          value={pdfYear}
          onChange={(e) => setPdfYear(e.target.value)}
          aria-label="Filter digests by year"
          className={`${mobile ? "w-full min-h-[44px]" : "w-auto min-h-[40px]"} px-3 py-2 text-xs sm:text-sm rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring`}
        >
          <option value="ALL">All Years</option>
          {pdfYears.map((y) => (
            <option key={y} value={y.toString()}>
              {y}
            </option>
          ))}
        </select>
      </label>

      <label className={mobile ? "block space-y-1.5" : "contents"}>
        {mobile && <span className="text-xs font-semibold text-muted-foreground">Month</span>}
        <select
          value={pdfMonth}
          onChange={(e) => setPdfMonth(e.target.value)}
          aria-label="Filter digests by month"
          className={`${mobile ? "w-full min-h-[44px]" : "w-auto min-h-[40px]"} px-3 py-2 text-xs sm:text-sm rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring`}
        >
          <option value="ALL">All Months</option>
          {MONTHS.map((m, idx) => (
            <option key={m} value={(idx + 1).toString()}>
              {m}
            </option>
          ))}
        </select>
      </label>
    </>
  )

  const quizFilterSelects = (mobile: boolean) => (
    <>
      <label className={mobile ? "block space-y-1.5" : "contents"}>
        {mobile && <span className="text-xs font-semibold text-muted-foreground">Year</span>}
        <select
          value={quizYear}
          onChange={(e) => setQuizYear(e.target.value)}
          aria-label="Filter quizzes by year"
          className={`${mobile ? "w-full min-h-[44px]" : "w-auto min-h-[40px]"} px-3 py-2 text-xs sm:text-sm rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring`}
        >
          <option value="ALL">All Years</option>
          <option value="2026">2026</option>
          <option value="2025">2025</option>
        </select>
      </label>

      <label className={mobile ? "block space-y-1.5" : "contents"}>
        {mobile && <span className="text-xs font-semibold text-muted-foreground">Month</span>}
        <select
          value={quizMonth}
          onChange={(e) => setQuizMonth(e.target.value)}
          aria-label="Filter quizzes by month"
          className={`${mobile ? "w-full min-h-[44px]" : "w-auto min-h-[40px]"} px-3 py-2 text-xs sm:text-sm rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring`}
        >
          <option value="ALL">All Months</option>
          {MONTHS.map((m, idx) => (
            <option key={m} value={(idx + 1).toString()}>
              {m}
            </option>
          ))}
        </select>
      </label>
    </>
  )

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      <PageHeader
        variant="hero"
        title="Current Affairs & Quizzes"
        subtitle="Stay ahead with curated monthly PDF digests, daily speed mocks, and bilingual practice tests for UPSC, BPSC, SSC, and State PSC."
        eyebrow={
          <>
            <Flame className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            <span>Current Affairs Command Center</span>
          </>
        }
        trustRow={
          <>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 border border-white/15 px-2 py-0.5 whitespace-nowrap">
              {pdfs.length > 0 ? `${pdfs.length} Monthly Digests` : "Monthly Digests"}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 border border-white/15 px-2 py-0.5 whitespace-nowrap">
              {dbQuizzes.length > 0 ? `${dbQuizzes.length} Active Quizzes` : "Daily & Weekly Quizzes"}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 border border-white/15 px-2 py-0.5 whitespace-nowrap">
              100% Free PDFs
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 border border-white/15 px-2 py-0.5 whitespace-nowrap font-devanagari">
              English &amp; हिंदी
            </span>
          </>
        }
        actions={
          <div className="flex items-center gap-2 shrink-0">
            {isTeacherOrAdmin && (
              <>
                <Link
                  href={uploadPdfHref}
                  data-testid="btn-upload-monthly-pdf"
                  className="px-3.5 py-2 rounded-xl bg-white text-teal-900 font-semibold text-xs hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5 min-h-[40px]"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Upload Monthly PDF</span>
                </Link>
                <Link
                  href={createQuizHref}
                  data-testid="btn-create-ca-quiz"
                  className="px-3.5 py-2 rounded-xl bg-primary hover:bg-teal-600 text-primary-foreground font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 min-h-[40px] border border-white/20"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Create CA Quiz</span>
                </Link>
              </>
            )}

            <Link
              href="/my-tests"
              onClick={handleMyQuizHistory}
              data-testid="btn-my-quiz-history"
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 min-h-[40px]"
            >
              <Award className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>My Quiz History</span>
            </Link>
          </div>
        }
      />

      {/* Mobile quick actions (keeps My Quiz History & teacher actions 1 tap away) */}
      <div className="flex sm:hidden items-center gap-2 overflow-x-auto no-scrollbar">
        <Link
          href="/my-tests"
          onClick={handleMyQuizHistory}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 px-3 min-h-[44px] rounded-xl border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted transition-colors"
        >
          <Award className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          <span>My Quiz History</span>
        </Link>
        {isTeacherOrAdmin && (
          <>
            <Link
              href={uploadPdfHref}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 px-3 min-h-[44px] rounded-xl border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span>Upload Monthly PDF</span>
            </Link>
            <Link
              href={createQuizHref}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 px-3 min-h-[44px] rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-teal-600 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Create CA Quiz</span>
            </Link>
          </>
        )}
      </div>

      <HubTabsStrip />

      {/* Goal Selector - clean wrapping strip with no stray scrollbar */}
      <GoalSelectorBar
        title="Target Exams & Focus"
        compact={true}
      />

      {/* SECTION 1: Monthly Current Affairs PDFs */}
      <section className="space-y-3 sm:space-y-4" data-testid="section-monthly-pdfs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <h2 className="text-[18px] leading-[24px] sm:text-xl font-bold tracking-tight text-foreground">
                Monthly Current Affairs Digests (PDFs)
              </h2>
            </div>
            <p className="text-[13px] leading-[19px] sm:text-sm text-muted-foreground mt-0.5 line-clamp-2">
              Download and study high-yield monthly magazine compilations available in English and Hindi.
            </p>
          </div>

          {/* Language filter pills */}
          <ChipScroller ariaLabel="Digest language filter" className="md:shrink-0">
            {(["ALL", "EN", "HI"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setPdfLang(lang)}
                aria-pressed={pdfLang === lang}
                className={`${chipClassName(pdfLang === lang)} ${lang === "HI" ? "font-devanagari" : ""}`}
              >
                {lang === "ALL" ? "All Languages" : lang === "EN" ? "English" : "हिंदी"}
              </button>
            ))}
          </ChipScroller>
        </div>

        {/* PDF Filters Bar */}
        <div className="flex items-center gap-2 sm:rounded-2xl sm:border sm:border-border sm:bg-card sm:p-3">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search monthly digests by title, month..."
              value={pdfSearch}
              onChange={(e) => setPdfSearch(e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[40px] pl-9 pr-4 py-2 text-sm rounded-xl border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="lg:hidden">
            <FilterSheet
              open={pdfFilterOpen}
              onOpenChange={setPdfFilterOpen}
              activeCount={pdfFilterCount}
              onReset={resetPdfFilters}
              title="Filter Monthly Digests"
              testId="ca-pdf-filter-sheet"
            >
              {pdfFilterSelects(true)}
            </FilterSheet>
          </div>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {pdfFilterSelects(false)}
          </div>
        </div>

        {/* PDF Active filter chips */}
        {hasPdfFilters && (
          <div className="flex flex-wrap items-center gap-1.5">
            {pdfYear !== "ALL" && (
              <button
                type="button"
                onClick={() => setPdfYear("ALL")}
                className="inline-flex items-center gap-1 rounded-xl bg-accent text-accent-foreground border border-primary/20 px-2.5 min-h-[32px] text-xs font-semibold"
              >
                <span>{pdfYear}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
            {pdfMonth !== "ALL" && (
              <button
                type="button"
                onClick={() => setPdfMonth("ALL")}
                className="inline-flex items-center gap-1 rounded-xl bg-accent text-accent-foreground border border-primary/20 px-2.5 min-h-[32px] text-xs font-semibold"
              >
                <span>{MONTHS[Number(pdfMonth) - 1] || pdfMonth}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
            {pdfLang !== "ALL" && (
              <button
                type="button"
                onClick={() => setPdfLang("ALL")}
                className="inline-flex items-center gap-1 rounded-xl bg-accent text-accent-foreground border border-primary/20 px-2.5 min-h-[32px] text-xs font-semibold"
              >
                <span>{pdfLang === "HI" ? "हिंदी" : "English"}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={resetPdfFilters}
              className="text-xs text-primary hover:underline font-semibold px-2 min-h-[32px] ml-auto"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* PDF Cards Grid */}
        {pdfDownloadError && (
          <div
            role="alert"
            data-testid="ca-pdf-download-error"
            className="mb-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium text-destructive"
          >
            <span>{pdfDownloadError}</span>
            <button
              type="button"
              onClick={() => setPdfDownloadError(null)}
              className="text-xs font-semibold underline shrink-0 cursor-pointer"
              aria-label="Dismiss download error"
            >
              Dismiss
            </button>
          </div>
        )}
        {filteredPdfs.length === 0 ? (
          pdfs.length === 0 || !hasPdfFilters ? (
            <EmptyState
              variant="empty"
              testId="ca-pdf-empty-state"
              className="py-5 px-4"
              title="No monthly digests published yet"
              description="Bilingual English and Hindi monthly magazine PDFs are being curated. Practice daily quizzes below or explore test series."
              actions={
                <Link
                  href="/test-series"
                  className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[36px] px-4 rounded-xl border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted transition-colors"
                >
                  Explore Test Series
                </Link>
              }
            />
          ) : (
            <EmptyState
              variant="filtered"
              testId="ca-pdf-empty-state"
              className="py-5 px-4"
              title="No Current Affairs PDFs match filters"
              description="Try adjusting the year, month, language, or search query."
              actions={
                <button
                  type="button"
                  onClick={resetPdfFilters}
                  className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[36px] px-4 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-teal-600 transition-colors"
                >
                  Reset Filters
                </button>
              }
            />
          )
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPdfs.map((doc) => {
              const monthName = MONTHS[doc.month - 1] || "Monthly"
              return (
                <div
                  key={doc.id}
                  data-testid="ca-pdf-card"
                  className="group relative bg-card rounded-2xl border border-border hover:border-primary/40 shadow-xs hover:shadow-md transition-all p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-accent text-accent-foreground border border-primary/20">
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        {monthName} {doc.year}
                      </span>
                      {userRole === "ADMIN" && doc.downloadCount > 0 && (
                        <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                          <Download className="w-3 h-3" aria-hidden="true" />
                          {doc.downloadCount}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-[15px] leading-[21px] text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {doc.title}
                      </h3>
                      {doc.titleHi && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1 font-devanagari">
                          {doc.titleHi}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25">
                        Free
                      </span>
                      {doc.pdfUrlEn && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-muted text-foreground border border-border">
                          <Globe className="w-3 h-3" aria-hidden="true" />
                          En {doc.fileSizeKbEn ? `(${formatKb(doc.fileSizeKbEn)})` : ""}
                        </span>
                      )}
                      {doc.pdfUrlHi && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-muted text-foreground border border-border font-devanagari">
                          <Globe className="w-3 h-3" aria-hidden="true" />
                          हिं {doc.fileSizeKbHi ? `(${formatKb(doc.fileSizeKbHi)})` : ""}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-border flex items-center justify-between gap-2">
                    <Link
                      href={buildPdfReaderHref({
                        src: `/api/current-affairs/file/${doc.id}?lang=${doc.pdfUrlEn ? "en" : "hi"}`,
                        downloadUrl: `/api/current-affairs/file/${doc.id}?lang=${doc.pdfUrlEn ? "en" : "hi"}&download=1`,
                        title: doc.title,
                        subtitle: `${MONTHS[doc.month - 1]} ${doc.year}`,
                        badge: "Current Affairs Magazine",
                      })}
                      data-testid={`btn-view-pdf-${doc.id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-semibold border border-border bg-card hover:bg-muted transition-colors text-foreground"
                    >
                      <Eye className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
                      <span>View PDF</span>
                    </Link>

                    <div className="flex items-center gap-1.5">
                      {doc.pdfUrlEn && (
                        <button
                          type="button"
                          onClick={() => handlePdfDownload(doc, "en")}
                          data-testid={`btn-download-en-${doc.id}`}
                          title="Download English PDF"
                          className="inline-flex items-center justify-center gap-1 px-3 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-teal-600 transition-colors shadow-xs"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Download{doc.pdfUrlHi ? " (EN)" : ""}</span>
                        </button>
                      )}
                      {doc.pdfUrlHi && (
                        <button
                          type="button"
                          onClick={() => handlePdfDownload(doc, "hi")}
                          data-testid={`btn-download-hi-${doc.id}`}
                          title="Download Hindi PDF"
                          className="inline-flex items-center justify-center gap-1 px-3 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-semibold border border-border bg-card text-foreground hover:bg-muted transition-colors font-devanagari"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>हिंदी</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: Current Affairs Quizzes (CBT) */}
      <section className="space-y-3 sm:space-y-4 pt-4 border-t border-border" data-testid="section-ca-quizzes">
        <div className="space-y-2.5">
          <div>
            <div className="flex items-center gap-2">
              <FileQuestion className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <h2 className="text-[18px] leading-[24px] sm:text-xl font-bold tracking-tight text-foreground">
                Current Affairs Quizzes &amp; CBT Tests
              </h2>
            </div>
            <p className="text-[13px] leading-[19px] sm:text-sm text-muted-foreground mt-0.5 line-clamp-2">
              Test your knowledge with daily speed mocks and time-bound sectionals with real exam CBT analytics.
            </p>
          </div>

          <ChipScroller ariaLabel="Quiz categories">
            {[
              { id: "all", label: "All Quizzes" },
              { id: "daily", label: "Daily Speed Tests" },
              { id: "weekly", label: "Weekly Roundups" },
              { id: "special", label: "State & Economy Specials" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveQuizTab(tab.id as any)}
                aria-pressed={activeQuizTab === tab.id}
                className={chipClassName(activeQuizTab === tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </ChipScroller>
        </div>

        {/* Quiz Filters Bar */}
        <div className="flex items-center gap-2 sm:rounded-2xl sm:border sm:border-border sm:bg-card sm:p-3">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search quizzes by title or keyword..."
              value={quizSearch}
              onChange={(e) => setQuizSearch(e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[40px] pl-9 pr-4 py-2 text-sm rounded-xl border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="lg:hidden">
            <FilterSheet
              open={quizFilterOpen}
              onOpenChange={setQuizFilterOpen}
              activeCount={quizFilterCount}
              onReset={resetQuizFilters}
              title="Filter Quizzes"
              testId="ca-quiz-filter-sheet"
            >
              {quizFilterSelects(true)}
            </FilterSheet>
          </div>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {quizFilterSelects(false)}
          </div>
        </div>

        {/* Error State with Retry */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <p className="text-xs sm:text-sm font-medium">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={fetchQuizzes}
              className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl bg-destructive text-destructive-foreground text-xs font-semibold hover:bg-destructive/90 flex items-center gap-1.5 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-card rounded-2xl border border-border p-4 space-y-3 animate-pulse"
              >
                <div className="h-4 bg-muted rounded w-1/3" />
                <div className="h-5 bg-muted rounded w-3/4" />
                <div className="h-10 bg-muted rounded w-full" />
                <div className="h-9 bg-muted rounded w-1/2 ml-auto" />
              </div>
            ))}
          </div>
        ) : filteredQuizzes.length === 0 ? (
          dbQuizzes.length === 0 || !hasQuizFilters ? (
            <EmptyState
              variant="empty"
              testId="ca-quiz-empty-state"
              icon={<FileQuestion className="w-6 h-6" aria-hidden="true" />}
              title="No quizzes available yet"
              description="New current affairs quizzes are added regularly. Practice full-length tests or explore previous year papers in the meantime."
              actions={
                <>
                  <Link
                    href="/test-series"
                    className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-teal-600 transition-colors"
                  >
                    Explore Test Series
                  </Link>
                  <Link
                    href="/pyqs"
                    className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted transition-colors"
                  >
                    Browse PYQs
                  </Link>
                </>
              }
            />
          ) : (
            <EmptyState
              variant="filtered"
              testId="ca-quiz-empty-state"
              icon={<FileQuestion className="w-6 h-6" aria-hidden="true" />}
              title="No matching quizzes found"
              description="No current affairs quizzes match your current filter or search query. Try changing filters or search terms."
              actions={
                <button
                  type="button"
                  onClick={resetQuizFilters}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-teal-600 transition-colors"
                >
                  Reset Filters
                </button>
              }
            />
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredQuizzes.map((quiz) => {
              const targetSeriesId = quiz.seriesId
              if (!targetSeriesId) return null
              const quizSlug = getQuizSlug(quiz)

              return (
                <div
                  key={quiz.id}
                  data-testid="current-affairs-quiz-card"
                  className="group relative bg-card rounded-2xl border border-border hover:border-primary/40 shadow-xs hover:shadow-md transition-all p-4 flex flex-col gap-3"
                >
                  {/* Top Tags Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-accent text-accent-foreground border border-primary/20">
                        {quiz.isTeacherAuthored ? "Faculty Authored" : "Current Affairs"}
                      </span>
                      {quiz.isFree && (
                        <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25">
                          Free
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1 font-devanagari shrink-0">
                      <Languages className="w-3 h-3" aria-hidden="true" />
                      <span>En / हिं</span>
                    </span>
                  </div>

                  {/* Quiz Title */}
                  <div className="space-y-0.5">
                    <Link href={`/current-affairs-quizzes/${quizSlug}`} className="group/link">
                      <h3 className="font-bold text-[15px] leading-[21px] text-foreground group-hover/link:text-primary transition-colors line-clamp-2">
                        {quiz.title}
                      </h3>
                    </Link>
                    {quiz.titleHi && (
                      <p className="text-xs text-muted-foreground line-clamp-1 font-devanagari">
                        {quiz.titleHi}
                      </p>
                    )}
                  </div>

                  {/* Compact Meta Row */}
                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-border text-center">
                    <div>
                      <span className="text-xs font-bold text-foreground">{quiz.questions}</span>
                      <p className="text-[11px] text-muted-foreground font-medium">Questions</p>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-foreground">{quiz.durationMinutes}m</span>
                      <p className="text-[11px] text-muted-foreground font-medium">Time</p>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-foreground">{quiz.marks}</span>
                      <p className="text-[11px] text-muted-foreground font-medium">Marks</p>
                    </div>
                  </div>

                  {/* Footer Action: no dead whitespace above attempt count */}
                  <div className="mt-auto pt-0.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    {userRole === "ADMIN" && typeof quiz.attempts === "number" && quiz.attempts > 0 ? (
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {quiz.attempts.toLocaleString()} attempted
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Ready to attempt
                      </span>
                    )}
                    <div className="w-full sm:w-auto">
                      <TestActionButton
                        testId={quiz.id}
                        seriesId={targetSeriesId}
                        testTitle={quiz.title}
                        status={userStatuses[quiz.id]}
                        customStartUrl={`/current-affairs-quizzes/${quizSlug}/instructions`}
                        returnPath={`/current-affairs-quizzes/${quizSlug}`}
                        isGuest={isGuest}
                        size="sm"
                        className="w-full sm:w-auto min-h-[44px] sm:min-h-[36px]"
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
