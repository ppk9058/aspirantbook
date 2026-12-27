"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { buildPassLoginHref, evaluatePyqLockState } from "@/lib/pyqs/pass-popup"
import { usePyqPassUnlock } from "@/lib/pyqs/usePyqPassUnlock"
import PassPurchaseModal from "@/components/pass/PassPurchaseModal"
import {
  PYQ_UNLOCK_PENDING_MESSAGE,
  buildPyqPdfSource,
  resolvePostPaymentPdfAction,
} from "@/lib/pyqs/pdf-reader"
import {
  Search,
  Filter,
  FileText,
  Download,
  Eye,
  Zap,
  CheckCircle2,
  Lock,
  Layers,
  Calendar,
  Sparkles,
  ArrowUpDown,
  BookOpen,
  X,
  Loader2,
} from "lucide-react"
import { ChipScroller, chipClassName } from "@/components/ui/redesign/ChipScroller"
import { FilterSheet } from "@/components/ui/redesign/FilterSheet"
import { EmptyState } from "@/components/ui/redesign/EmptyState"

export interface PyqStudentPaper {
  id: string
  title: string
  slug: string
  year: number
  stage: string
  shift?: string | null
  subject?: string | null
  paperPdfUrl: string
  solutionPdfUrl?: string | null
  pdfFileSizeKb?: number | null
  pageCount?: number | null
  accessType: string
  unlockPrice: number
  canAccess?: boolean
  hasCbtMode: boolean
  cbtTestId?: string | null
  downloadCount: number
  attemptCount: number
  createdAt: string | Date
  category: { name: string; slug: string; badgeColor?: string | null }
  subExam?: { name: string; slug: string } | null
}

export interface PyqCategoryItem {
  id: string
  name: string
  slug: string
  badgeColor?: string | null
  _count?: { papers: number }
}

export function PyqStudentListingClient({
  initialPapers,
  categories,
  isAuthenticated = false,
  hasActivePass = false,
}: {
  initialPapers: PyqStudentPaper[]
  categories: PyqCategoryItem[]
  isAuthenticated?: boolean
  /** Server-resolved database Pass entitlement (never session role). */
  hasActivePass?: boolean
}) {
  const router = useRouter()
  const pathname = usePathname()
  const hasLockedPapers = useMemo(
    () => initialPapers.some((paper) => evaluatePyqLockState(paper) === "locked"),
    [initialPapers]
  )
  const {
    openPassCheckout,
    isProcessing: isPassProcessing,
    error: passError,
    isPassModalOpen,
    closePassModal,
    handleModalSuccess,
  } = usePyqPassUnlock({
    hasActivePass,
    autoOpenEnabled: hasLockedPapers,
    isAuthenticated,
  })
  // Set after a verified Pass payment when the file endpoint is not ready yet.
  const [unlockPaper, setUnlockPaper] = useState<PyqStudentPaper | null>(null)
  const [unlockState, setUnlockState] = useState<"idle" | "checking" | "pending" | "error">("idle")
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL")
  const [selectedStage, setSelectedStage] = useState<string>("ALL")
  const [selectedAccess, setSelectedAccess] = useState<string>("ALL")
  const [sortBy, setSortBy] = useState<"year" | "downloads" | "recent">("year")
  const [filterSheetOpen, setFilterSheetOpen] = useState(false)

  const filteredPapers = useMemo(() => {
    return initialPapers
      .filter((paper) => {
        const query = search.trim().toLowerCase()
        const matchesSearch =
          !query ||
          paper.title.toLowerCase().includes(query) ||
          paper.year.toString().includes(query) ||
          (paper.subject && paper.subject.toLowerCase().includes(query)) ||
          paper.category.name.toLowerCase().includes(query) ||
          (paper.subExam && paper.subExam.name.toLowerCase().includes(query))

        const matchesCategory =
          selectedCategory === "ALL" ||
          paper.category.slug.toLowerCase() === selectedCategory.toLowerCase() ||
          paper.category.name.toLowerCase() === selectedCategory.toLowerCase()

        const matchesStage = selectedStage === "ALL" || paper.stage === selectedStage
        const matchesAccess = selectedAccess === "ALL" || paper.accessType === selectedAccess

        return matchesSearch && matchesCategory && matchesStage && matchesAccess
      })
      .sort((a, b) => {
        if (sortBy === "year") return b.year - a.year
        if (sortBy === "downloads") return (b.downloadCount || 0) - (a.downloadCount || 0)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
  }, [initialPapers, search, selectedCategory, selectedStage, selectedAccess, sortBy])

  const clearFilters = () => {
    setSearch("")
    setSelectedCategory("ALL")
    setSelectedStage("ALL")
    setSelectedAccess("ALL")
  }

  const hasActiveFilters = search || selectedCategory !== "ALL" || selectedStage !== "ALL" || selectedAccess !== "ALL"

  // After payment, fulfilment can lag: probe the file endpoint once, then either
  // navigate to /pyqs/pdf-view or show the retry message. Never loop on its own.
  const verifyUnlockedPaper = async (paper: PyqStudentPaper) => {
    setUnlockPaper(paper)
    setUnlockState("checking")

    let status = 0
    try {
      const res = await fetch(buildPyqPdfSource(paper.id), {
        method: "GET",
        redirect: "manual",
        cache: "no-store",
      })
      status = res.status
      try {
        await res.body?.cancel()
      } catch (cancelError) {
        console.warn("PYQ PDF probe: response body already closed", cancelError)
      }
    } catch (probeError) {
      console.warn("PYQ PDF probe failed; letting the reader page try the file", probeError)
      status = 0
    }

    const action = resolvePostPaymentPdfAction(status)
    if (action === "open") {
      setUnlockState("idle")
      setUnlockPaper(null)
      router.push(`/pyqs/pdf-view?paperId=${encodeURIComponent(paper.id)}`)
      return
    }
    setUnlockState(action)
  }

  // Locked PYQ click: same-page Pass Razorpay popup for signed-in students,
  // /login with a safe return path to this page for guests.
  const handlePassClick = (paper: PyqStudentPaper) => {
    if (!isAuthenticated) {
      router.push(buildPassLoginHref(pathname || "/pyqs"))
      return
    }
    // After a verified payment the modal opens for the clicked paper.
    void openPassCheckout(() => {
      void verifyUnlockedPaper(paper)
    })
  }

  // Search and filters are client state, so they only work once React has
  // hydrated. Expose that fact so an automation (or a slow device) can wait for
  // it instead of typing into an inert input and silently losing the keystrokes.
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])

  const activeFilterCount =
    (selectedStage !== "ALL" ? 1 : 0) +
    (selectedAccess !== "ALL" ? 1 : 0) +
    (sortBy !== "year" ? 1 : 0)

  const filterSelects = (mobile: boolean) => (
    <>
      <label className={mobile ? "block space-y-1.5" : "contents"}>
        {mobile && <span className="text-xs font-semibold text-muted-foreground">Stage</span>}
        <select
          value={selectedStage}
          onChange={(e) => setSelectedStage(e.target.value)}
          aria-label="Filter by Stage"
          className={`${mobile ? "w-full min-h-[44px]" : "w-auto min-h-[40px]"} px-3 py-2 text-xs font-semibold rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer`}
        >
          <option value="ALL">All Stages</option>
          <option value="PRELIMS">Prelims</option>
          <option value="MAINS">Mains</option>
          <option value="INTERVIEW">Interview / Theory</option>
        </select>
      </label>

      <label className={mobile ? "block space-y-1.5" : "contents"}>
        {mobile && <span className="text-xs font-semibold text-muted-foreground">Pricing</span>}
        <select
          value={selectedAccess}
          onChange={(e) => setSelectedAccess(e.target.value)}
          aria-label="Filter by Price"
          className={`${mobile ? "w-full min-h-[44px]" : "w-auto min-h-[40px]"} px-3 py-2 text-xs font-semibold rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer`}
        >
          <option value="ALL">All Pricing</option>
          <option value="FREE">Free</option>
          <option value="PAID">Paid</option>
        </select>
      </label>

      <label className={mobile ? "block space-y-1.5" : "contents"}>
        {mobile && <span className="text-xs font-semibold text-muted-foreground">Sort by</span>}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          aria-label="Sort papers"
          className={`${mobile ? "w-full min-h-[44px]" : "w-auto min-h-[40px]"} px-3.5 py-2 text-xs font-semibold rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer`}
        >
          <option value="year">Latest Exam Year</option>
          <option value="downloads">Most Downloaded</option>
          <option value="recent">Recently Added</option>
        </select>
      </label>
    </>
  )

  return (
    <div
      className="space-y-2 sm:space-y-4"
      data-testid="pyqs-listing-root"
      data-hydrated={hydrated ? "true" : "false"}
    >
      {/* Search & Filter Control Center (compact above the fold on 360px) */}
      <div className="space-y-2 sm:rounded-2xl sm:border sm:border-border sm:bg-card sm:p-4 sm:shadow-xs">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by exam, subject, or year (e.g. History, 2024)..."
              className="w-full min-h-[44px] sm:min-h-[40px] pl-10 pr-9 py-2 text-sm rounded-xl border border-input bg-card text-foreground placeholder:text-muted-foreground focus:bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg transition-colors"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile: Filters bottom sheet trigger */}
          <div className="lg:hidden">
            <FilterSheet
              open={filterSheetOpen}
              onOpenChange={setFilterSheetOpen}
              activeCount={activeFilterCount}
              onReset={clearFilters}
              title="Filter Papers"
              testId="pyq-filter-sheet"
            >
              {filterSelects(true)}
            </FilterSheet>
          </div>

          {/* Desktop: Inline selectors */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {filterSelects(false)}
          </div>
        </div>

        {/* Category Chips: single horizontal scroll row with hidden scrollbar & fade edge */}
        <ChipScroller ariaLabel="Exam categories">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            aria-pressed={selectedCategory === "ALL"}
            className={chipClassName(selectedCategory === "ALL")}
          >
            All Categories
          </button>
          {categories.map((cat) => {
            const active = selectedCategory.toLowerCase() === cat.slug.toLowerCase()
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                aria-pressed={active}
                className={chipClassName(active)}
              >
                {cat.name}
              </button>
            )
          })}
        </ChipScroller>

        {/* Active filter removable chips + Reset Filters */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {selectedCategory !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className="inline-flex items-center gap-1 rounded-xl bg-accent text-accent-foreground border border-primary/20 px-2.5 min-h-[32px] text-xs font-semibold hover:bg-muted"
                aria-label={`Remove category filter ${selectedCategory}`}
              >
                <span>{selectedCategory}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
            {selectedStage !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedStage("ALL")}
                className="inline-flex items-center gap-1 rounded-xl bg-accent text-accent-foreground border border-primary/20 px-2.5 min-h-[32px] text-xs font-semibold hover:bg-muted"
                aria-label={`Remove stage filter ${selectedStage}`}
              >
                <span>{selectedStage}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
            {selectedAccess !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedAccess("ALL")}
                className="inline-flex items-center gap-1 rounded-xl bg-accent text-accent-foreground border border-primary/20 px-2.5 min-h-[32px] text-xs font-semibold hover:bg-muted"
                aria-label={`Remove pricing filter ${selectedAccess}`}
              >
                <span>{selectedAccess}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-primary hover:underline font-semibold px-2 min-h-[32px] ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-0.5">
        <span>
          Showing <strong className="text-foreground font-bold">{filteredPapers.length}</strong> previous year papers
        </span>
      </div>

      {/* Post-payment unlock status: only shown after a verified Pass payment. */}
      {unlockState !== "idle" && (
        <div
          role="status"
          aria-live="polite"
          data-testid="pyq-unlock-status"
          className={`flex flex-wrap items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            unlockState === "pending"
              ? "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200"
              : unlockState === "error"
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : "border-border bg-muted/50 text-muted-foreground"
          }`}
        >
          {unlockState === "checking" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span>Checking access…</span>
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              <span>
                {unlockState === "pending"
                  ? PYQ_UNLOCK_PENDING_MESSAGE
                  : "We could not confirm access. Please retry."}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (unlockPaper) void verifyUnlockedPaper(unlockPaper)
                }}
                className="ml-auto rounded-lg border border-current px-3 py-1 min-h-11 inline-flex items-center text-[11px] font-bold hover:bg-background/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
              >
                Retry
              </button>
            </>
          )}
        </div>
      )}

      {/* Featured Interactive Solved Paper Card (71st BPSC Prelims) */}
      {(selectedCategory === "ALL" ||
        selectedCategory.toLowerCase().includes("bpsc") ||
        selectedCategory.toLowerCase().includes("bihar")) && (
        <section
          data-testid="featured-solved-pyq-card"
          className="rounded-2xl border border-[#0F2942]/20 dark:border-teal-700/40 bg-gradient-to-r from-[#0F2942] via-[#133A5A] to-[#0F766E] text-white p-4 sm:p-5 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white/15 border border-white/25">
                  <Sparkles className="w-3 h-3 text-amber-300" aria-hidden="true" />
                  BPSC Prelims · Solved
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-100 border border-amber-300/30">
                  Interactive + Printable PDF
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-100 border border-emerald-300/30">
                  Free
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black tracking-tight leading-snug">
                71st BPSC Prelims — Complete Solved Question Paper
              </h2>
              <p className="text-xs text-white/85 leading-relaxed max-w-2xl">
                All 150 questions complete (Set H · Q1–Q150): interactive MCQs, structured explanations, tables, diagrams, option-wise analysis, BPSC final-key alerts, probable MCQs &amp; A4 print-ready PDF.
              </p>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <Link
                href="/pyqs/71st-bpsc-prelims-solved"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-white text-[#0F2942] hover:bg-slate-100 text-xs font-extrabold shadow-xs transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Read Solved Paper</span>
              </Link>
              <Link
                href="/pyqs/71st-bpsc-prelims-solved#quick-revision-key"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold transition-colors whitespace-nowrap"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>Answer Key</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Featured Interactive Solved Paper Card (70th BPSC Prelims) */}
      {(selectedCategory === "ALL" ||
        selectedCategory.toLowerCase().includes("bpsc") ||
        selectedCategory.toLowerCase().includes("bihar")) && (
        <section
          data-testid="featured-solved-pyq-card-70th"
          className="rounded-2xl border border-[#0F2942]/20 dark:border-amber-700/40 bg-gradient-to-r from-[#1E3A5F] via-[#0F2942] to-[#0D6E6E] text-white p-4 sm:p-5 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white/15 border border-white/25">
                  <Sparkles className="w-3 h-3 text-amber-300" aria-hidden="true" />
                  70th BPSC Prelims · Solved
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-100 border border-amber-300/30">
                  Interactive + Printable PDF
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-100 border border-emerald-300/30">
                  Free
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black tracking-tight leading-snug">
                70th BPSC Prelims — Complete Solved Question Paper
              </h2>
              <p className="text-xs text-white/85 leading-relaxed max-w-2xl">
                Complete 150 questions (Batches 1–6): interactive MCQs, structured concept explanations, tables, flowcharts, option-wise analysis, factual corrections &amp; A4 print-ready PDF.
              </p>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <Link
                href="/pyqs/70th-bpsc-prelims-solved"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-white text-[#0F2942] hover:bg-slate-100 text-xs font-extrabold shadow-xs transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Read Solved Paper</span>
              </Link>
              <Link
                href="/pyqs/70th-bpsc-prelims-solved#quick-revision-key"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold transition-colors whitespace-nowrap"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>Answer Key</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Paper Grid */}
      {filteredPapers.length === 0 ? (
        initialPapers.length === 0 || !hasActiveFilters ? (
          <EmptyState
            variant="empty"
            testId="pyqs-empty-state"
            icon={<BookOpen className="w-6 h-6" aria-hidden="true" />}
            title="No previous year papers yet"
            description="Official previous year question papers will appear here once published. Meanwhile, practice with mock test series or explore courses."
            actions={
              <>
                <Link
                  href="/test-series"
                  className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-teal-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Explore Test Series
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Explore Courses
                </Link>
              </>
            }
          />
        ) : (
          <EmptyState
            variant="filtered"
            testId="pyqs-empty-state"
            icon={<BookOpen className="w-6 h-6" aria-hidden="true" />}
            title="No matching papers found"
            description="We couldn't find any papers matching your current search or filter combination."
            actions={
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center min-h-[44px] px-4 bg-primary text-primary-foreground text-xs font-semibold rounded-xl hover:bg-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
              >
                Show All Papers
              </button>
            }
          />
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPapers.map((paper) => (
            <div
              key={paper.id}
              data-testid="pyq-paper-card"
              className="group relative flex flex-col justify-between bg-card text-card-foreground rounded-2xl border border-border hover:border-primary/40 shadow-xs hover:shadow-md transition-all p-4 space-y-3"
            >
              <div className="space-y-2">
                {/* Badges Bar */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                    <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-accent text-accent-foreground border border-primary/20">
                      {paper.category.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-muted text-muted-foreground border border-border">
                      {paper.stage}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-muted text-foreground border border-border">
                      {paper.year}
                    </span>
                    {paper.accessType === "PAID" || paper.accessType === "PASS_ONLY" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/25">
                        <Lock className="w-3 h-3" aria-hidden="true" />Pass
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        Free
                      </span>
                    )}
                  </div>
                </div>

                {/* Title */}
                <h3 className="font-bold text-foreground text-[15px] leading-[21px] line-clamp-2 group-hover:text-primary transition-colors break-words font-devanagari">
                  <Link href={`/pyqs/${paper.category.slug}/${paper.slug}`} className="hover:underline">
                    {paper.title}
                  </Link>
                </h3>

                {/* Subject & Sub-exam */}
                {(paper.subject || paper.subExam || paper.hasCbtMode) && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {paper.subject && (
                      <span className="inline-flex items-center gap-1 min-w-0">
                        <FileText className="w-3.5 h-3.5 text-primary/70 shrink-0" aria-hidden="true" />
                        <span className="truncate text-foreground font-medium">{paper.subject}</span>
                      </span>
                    )}
                    {paper.subExam && (
                      <span className="truncate">{paper.subExam.name}</span>
                    )}
                    {paper.hasCbtMode && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-accent text-accent-foreground text-[11px] font-semibold border border-primary/20">
                        <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />
                        CBT Ready
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Meta & Actions Footer */}
              <div className="pt-2.5 border-t border-border space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Download className="w-3 h-3" aria-hidden="true" />
                    Official PDF
                  </span>
                  {paper.pdfFileSizeKb ? (
                    <span>{paper.pdfFileSizeKb} KB</span>
                  ) : paper.pageCount ? (
                    <span>{paper.pageCount} pages</span>
                  ) : null}
                </div>

                {/* Actions: Primary + Outline Secondary */}
                <div className="flex items-center gap-2">
                  {evaluatePyqLockState(paper) === "locked" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handlePassClick(paper)}
                        disabled={isPassProcessing}
                        data-testid="pyq-pass-unlock-cta"
                        title="This paper needs the AspirantBook Pass"
                        className="flex-1 min-h-[44px] px-4 text-xs font-semibold text-center rounded-xl bg-primary hover:bg-teal-600 text-primary-foreground shadow-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        {isPassProcessing ? "Opening checkout..." : "Get Pass to View"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePassClick(paper)}
                        disabled={isPassProcessing}
                        title="This paper needs the AspirantBook Pass"
                        aria-label={`Get Pass to download ${paper.title}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted border border-border rounded-xl transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Lock className="w-4 h-4" aria-hidden="true" />
                      </button>

                      {paper.hasCbtMode && paper.cbtTestId && (
                        <button
                          type="button"
                          onClick={() => handlePassClick(paper)}
                          disabled={isPassProcessing}
                          title="This paper needs the AspirantBook Pass"
                          className="min-h-[44px] px-3 text-xs font-semibold text-center rounded-xl bg-card text-foreground hover:bg-muted border border-border transition-colors flex items-center justify-center gap-1 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Zap className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                          <span>Test</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <Link
                        href={`/pyqs/pdf-view?paperId=${encodeURIComponent(paper.id)}`}
                        className="flex-1 min-h-[44px] px-4 text-xs font-semibold text-center rounded-xl bg-primary text-primary-foreground hover:bg-teal-600 shadow-xs transition-colors flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View PDF</span>
                      </Link>

                      <a
                        href={`/api/pyqs/file/${paper.id}?download=1`}
                        download
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted border border-border rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        title="Download Paper"
                        aria-label={`Download ${paper.title}`}
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                      </a>

                      {paper.hasCbtMode && paper.cbtTestId && (
                        <Link
                          href={`/test-series/${paper.cbtTestId}/instructions?testId=${paper.cbtTestId}`}
                          className="min-h-[44px] px-3 text-xs font-semibold text-center rounded-xl bg-card text-foreground hover:bg-muted border border-border transition-colors flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Zap className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                          <span>Test</span>
                        </Link>
                      )}
                    </>
                  )}
                </div>

                {passError && (
                  <p role="alert" className="text-[11px] font-semibold text-destructive">
                    {passError}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <PassPurchaseModal
        isOpen={isPassModalOpen}
        onClose={closePassModal}
        onSuccess={handleModalSuccess}
      />
    </div>
  )
}
