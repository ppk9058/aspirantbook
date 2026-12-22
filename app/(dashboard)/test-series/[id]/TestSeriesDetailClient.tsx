"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { ExpandableText } from "@/components/ui/ExpandableText"
import { WhyChooseGrid } from "@/components/test-series/WhyChooseGrid"
import { SeriesJourneyStrip } from "@/components/test-series/SeriesJourneyStrip"
import {
    normalizeSeriesDisplayConfig,
    resolveDiscountLabel,
} from "@/lib/test-series/display-config.shared"
import { useParams, useRouter, notFound } from "next/navigation"
import { useSession } from "next-auth/react"
import {
    Clock,
    Globe,
    Share2,
    Check,
    Plus,
    CheckCheck,
    Lock,
    Play,
    ArrowRight,
    Search,
    X,
    Bookmark,
    Shield,
    FileText,
    HelpCircle,
    ChevronRight,
    Award,
    AlertCircle,
    BarChart3,
    BookOpen,
    Sparkles,
    Star,
    ChevronDown,
} from "lucide-react"
import EnrollButton from "@/components/test-series/EnrollButton"
import { TestActionButton } from "@/components/test-series/TestActionButton"
import { useGoal } from "@/components/providers/GoalProvider"
import { AuthwallGate } from "@/components/authwall/AuthwallGate"
import { AuthwallUnlockToast } from "@/components/authwall/AuthwallUnlockToast"
import { SHOW_PREMIUM_PLAN } from "@/lib/config/premium"
import PassPurchaseModal from "@/components/pass/PassPurchaseModal"
import { usePassPurchaseModal } from "@/lib/payments/usePassPurchaseModal"
import { useSamePageBuyNow } from "@/lib/payments/useSamePageBuyNow"
import { usePassStatus } from "@/lib/auth/usePassStatus"
import { isIndividuallyPriced as checkIsPriced } from "@/lib/pricing/is-priced"
import { resolveTestLockState, isPaidSeriesEnrolled } from "@/lib/test-series/lock-state"
import { formatLiveEndTime, isLiveWindowActive } from "@/lib/test-series/live-window"
import { TEST_TYPE_LABELS } from "@/lib/exam/labels"
import { ChipScroller, chipClassName } from "@/components/ui/redesign/ChipScroller"
import CheckoutPolicyLinks from "@/components/legal/CheckoutPolicyLinks"
import Image from "next/image"

interface TestItem {
    id: string
    title: string
    questions: number
    marks: number
    durationMinutes: number
    languages: string
    isFree: boolean
    attempts?: number
    testType?: string
    isLockedForGuest?: boolean
    syllabus?: string | null
    syllabusHi?: string | null
    isLive?: boolean
    liveStartAt?: string | null
    liveEndAt?: string | null
    createdById?: string | null
    order?: number
}

interface TestSection {
    id: string
    title: string
    hindiTitle?: string
    count: number
    tests: TestItem[]
}

interface TestSeriesDetailClientProps {
    initialSeries?: any
}

function TestCardItem({
    test,
    currentSeries,
    submittedAttempts,
    session,
    testStatusMap,
    statusLoading,
    isEnrolled,
    enrollmentLoading,
    hasActivePass,
    setIsPassModalOpen,
    onBuySeries,
}: {
    test: TestItem
    currentSeries: any
    submittedAttempts: Record<string, string>
    session: any
    testStatusMap: Record<string, any>
    statusLoading: boolean
    isEnrolled: boolean
    enrollmentLoading: boolean
    /** Database-backed Pass entitlement (server resolved). */
    hasActivePass?: boolean
    setIsPassModalOpen: (open: boolean) => void
    onBuySeries?: () => void
}) {
    const [syllabusLang, setSyllabusLang] = useState<"en" | "hi">("en")
    const [syllabusOpen, setSyllabusOpen] = useState(false)

    const userAttemptId = submittedAttempts[test.id]
    const isAdmin = session?.user?.role === "ADMIN"
    const isAuthorTeacher = session?.user?.role === "TEACHER" && test.createdById === session?.user?.id
    const isStaffWithAccess = isAdmin || isAuthorTeacher

    // Check live window. Evaluated after mount and formatted in IST so the
    // server and client can never render different time strings.
    const [nowMs, setNowMs] = useState<number | null>(null)
    useEffect(() => {
        setNowMs(Date.now())
    }, [])
    const isLiveActive = Boolean(
        test.isLive && test.liveEndAt && nowMs !== null && isLiveWindowActive(test.liveEndAt, nowMs)
    )
    const liveEndsLabel = test.liveEndAt ? formatLiveEndTime(test.liveEndAt) : ""
    const liveLockedReason = `Available after live test ends${liveEndsLabel ? ` at ${liveEndsLabel}` : ""}`

    // Access decisions
    const canViewSolutions = isStaffWithAccess || (!!userAttemptId && !isLiveActive)
    const solutionsLockedReason = !session?.user
        ? "Sign in and submit the test to view solutions"
        : !userAttemptId && !isStaffWithAccess
        ? "Submit the test to view solutions"
        : isLiveActive
        ? liveLockedReason
        : ""

    const canViewLeaderboard = isStaffWithAccess || (!!userAttemptId && !isLiveActive)
    const leaderboardLockedReason = !session?.user
        ? "Sign in and submit the test to view rankings"
        : !userAttemptId && !isStaffWithAccess
        ? "Submit the test to view rankings"
        : isLiveActive
        ? liveLockedReason
        : ""

    const solutionsHref = userAttemptId
        ? `/test-series/${currentSeries.id}/solutions?testId=${encodeURIComponent(test.id)}&attemptId=${encodeURIComponent(userAttemptId)}`
        : `/test-series/${currentSeries.id}/solutions?testId=${encodeURIComponent(test.id)}`

    const hasEnglish = Boolean(test.syllabus?.trim())
    const hasHindi = Boolean(test.syllabusHi?.trim())
    const hasSyllabus = hasEnglish || hasHindi
    const hasBothLanguages = hasEnglish && hasHindi

    const displayedSyllabus =
        hasBothLanguages
            ? syllabusLang === "hi"
                ? test.syllabusHi
                : test.syllabus
            : hasEnglish
            ? test.syllabus
            : test.syllabusHi

    const isIndividuallyPriced = checkIsPriced((currentSeries as any)?.price)
    const isFreeSample = Boolean(
        currentSeries?.isPro && (test.isFree || (test as any).accessMode === "FREE" || (test as any).isFreeSample)
    )
    const lockState = resolveTestLockState({
        isFree: test.isFree,
        accessMode: (test as any).accessMode,
        isFreeSample,
        // Active Pass always unlocks test series (even when individually priced),
        // alongside individual purchase/enrollment.
        isEnrolled: isEnrolled || Boolean(hasActivePass),
    })

    return (
        <div className="p-4 sm:p-5 space-y-3 transition-colors hover:bg-gray-50/40 dark:hover:bg-white/5">
            {/* Row 1: Title and All Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-wrap min-w-0 flex-1">
                    <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white leading-snug break-words">
                        {test.title}
                    </h4>
                    {currentSeries.isPro && (test.isFree || (test as any).accessMode === "FREE" || (test as any).isFreeSample) ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 uppercase shrink-0">
                            Free
                        </span>
                    ) : test.isFree ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 uppercase shrink-0">
                            Free
                        </span>
                    ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1 uppercase shrink-0">
                            <Lock className="h-2.5 w-2.5" />
                            Pro
                        </span>
                    )}
                </div>

                <div className="w-full sm:w-auto flex items-center justify-end flex-wrap gap-2 shrink-0">
                    {canViewSolutions ? (
                        <Link
                            href={solutionsHref}
                            className="min-h-[44px] px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-500/40 text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                            title="View Solutions"
                        >
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Solutions</span>
                        </Link>
                    ) : (
                        <button
                            type="button"
                            disabled
                            className="min-h-[44px] px-3 py-2 rounded-xl border border-gray-200/70 dark:border-gray-800 text-gray-400 dark:text-gray-600 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-not-allowed opacity-60 shrink-0"
                            title={solutionsLockedReason}
                        >
                            <Lock className="h-3.5 w-3.5" />
                            <span>Solutions</span>
                        </button>
                    )}

                    {canViewLeaderboard ? (
                        <Link
                            href={`/test-series/${test.id}/leaderboard`}
                            className="min-h-[44px] px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 hover:border-sky-500/40 text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                            title="View Leaderboard"
                        >
                            <BarChart3 className="h-3.5 w-3.5 text-sky-600" />
                            <span>Rankings</span>
                        </Link>
                    ) : (
                        <button
                            type="button"
                            disabled
                            className="min-h-[44px] px-3 py-2 rounded-xl border border-gray-200/70 dark:border-gray-800 text-gray-400 dark:text-gray-600 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-not-allowed opacity-60 shrink-0"
                            title={leaderboardLockedReason}
                        >
                            <Lock className="h-3.5 w-3.5" />
                            <span>Rankings</span>
                        </button>
                    )}

                    <TestActionButton
                        testId={test.id}
                        seriesId={currentSeries.id}
                        testTitle={test.title}
                        status={testStatusMap[test.id]}
                        loading={statusLoading || (!lockState.isFreeForUser && enrollmentLoading)}
                        returnPath={`/test-series/${currentSeries.id}`}
                        isLocked={lockState.lockedForUser}
                        disabled={lockState.disabled}
                        disabledLabel="Locked"
                        price={isIndividuallyPriced ? (currentSeries as any).price : null}
                        onUnlockClick={() => {
                            if (isIndividuallyPriced && onBuySeries) {
                                onBuySeries()
                            } else {
                                setIsPassModalOpen(true)
                            }
                        }}
                        isFreeSample={isFreeSample}
                    />
                </div>
            </div>

            {/* Row 2: Meta Row */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-gray-500 dark:text-gray-400 font-medium">
                <span className="flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5 text-gray-400" />
                    <span>{test.questions} Questions</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                    <Award className="h-3.5 w-3.5 text-gray-400" />
                    <span>{test.marks} Marks</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                    <span>{test.durationMinutes} Mins</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5 text-gray-400" />
                    <span>{test.languages}</span>
                </span>
            </div>

            {/* Row 3: Collapsible Syllabus (hidden if no syllabus) */}
            {hasSyllabus && displayedSyllabus && (
                <div className="space-y-2">
                    <button
                        type="button"
                        onClick={() => setSyllabusOpen((prev) => !prev)}
                        aria-expanded={syllabusOpen}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg border border-border bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
                    >
                        <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>{syllabusOpen ? "Hide Syllabus" : "Syllabus"}</span>
                        <ChevronDown
                            className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${syllabusOpen ? "rotate-180" : ""}`}
                            aria-hidden="true"
                        />
                    </button>

                    {syllabusOpen && (
                        <div className="bg-muted/40 rounded-xl p-3.5 sm:p-4 border border-border space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                    <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                                    <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                                        Syllabus
                                    </span>
                                </div>
                                {hasBothLanguages && (
                                    <div className="inline-flex rounded-lg border border-border p-0.5 bg-card text-xs font-semibold">
                                        <button
                                            type="button"
                                            onClick={() => setSyllabusLang("en")}
                                            className={`px-3 py-1.5 min-h-[36px] rounded-md transition-colors cursor-pointer inline-flex items-center justify-center ${
                                                syllabusLang === "en"
                                                    ? "bg-primary text-primary-foreground shadow-2xs"
                                                    : "text-muted-foreground hover:text-foreground"
                                            }`}
                                        >
                                            English
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setSyllabusLang("hi")}
                                            className={`px-3 py-1.5 min-h-[36px] rounded-md transition-colors cursor-pointer inline-flex items-center justify-center font-devanagari ${
                                                syllabusLang === "hi"
                                                    ? "bg-primary text-primary-foreground shadow-2xs"
                                                    : "text-muted-foreground hover:text-foreground"
                                            }`}
                                        >
                                            हिन्दी
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div className="text-[14px] sm:text-[15px] text-foreground/90 leading-relaxed whitespace-pre-line break-words font-devanagari">
                                {displayedSyllabus}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default function TestSeriesDetailClient({ initialSeries }: TestSeriesDetailClientProps = {}) {
    const params = useParams()
    const router = useRouter()
    const seriesId = params?.id as string
    const { data: session } = useSession()
    const { selectedGoal, isLoaded } = useGoal()
    const canCreate =
        session?.user?.role === "TEACHER" || session?.user?.role === "ADMIN"

    const [seriesNotFound, setSeriesNotFound] = useState(false)
    const [seriesLoading, setSeriesLoading] = useState(!initialSeries)
    const [customSeriesPackage, setCustomSeriesPackage] = useState<any | null>(initialSeries || null)
    const [moreTestSeries, setMoreTestSeries] = useState<any[]>([])
    const [submittedAttempts, setSubmittedAttempts] = useState<Record<string, string>>({})
    const [testStatusMap, setTestStatusMap] = useState<Record<string, any>>({})
    const [statusLoading, setStatusLoading] = useState(true)
    const [isEnrolled, setIsEnrolled] = useState(false)
    const [enrollmentLoading, setEnrollmentLoading] = useState(Boolean(session?.user?.id))

    const fetchEnrollment = useCallback(async () => {
        if (!seriesId || !session?.user?.id) {
            setIsEnrolled(false)
            setEnrollmentLoading(false)
            return
        }
        setEnrollmentLoading(true)
        try {
            const res = await fetch(`/api/exam/series/enroll?seriesId=${encodeURIComponent(seriesId)}`)
            if (!res.ok) {
                setIsEnrolled(false)
                return
            }
            const data = await res.json()
            setIsEnrolled(isPaidSeriesEnrolled(data))
        } catch {
            setIsEnrolled(false)
        } finally {
            setEnrollmentLoading(false)
        }
    }, [seriesId, session?.user?.id])

    // Load series enrollment for authenticated user
    useEffect(() => {
        let isMounted = true
        if (!seriesId || !session?.user?.id) {
            setIsEnrolled(false)
            setEnrollmentLoading(false)
            return
        }

        setEnrollmentLoading(true)
        fetch(`/api/exam/series/enroll?seriesId=${encodeURIComponent(seriesId)}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!isMounted) return
                setIsEnrolled(isPaidSeriesEnrolled(data))
            })
            .catch(() => {
                if (isMounted) setIsEnrolled(false)
            })
            .finally(() => {
                if (isMounted) setEnrollmentLoading(false)
            })

        return () => {
            isMounted = false
        }
    }, [seriesId, session?.user?.id])

    // Load recommendations from dedicated server recommendations endpoint once GoalProvider is hydrated
    useEffect(() => {
        let isMounted = true
        if (!seriesId || !isLoaded) return

        const effectiveGoal = customSeriesPackage?.category || selectedGoal?.id || ""
        const goalParam = effectiveGoal ? `&goal=${encodeURIComponent(effectiveGoal)}` : ""
        fetch(`/api/exam/series/recommendations?seriesId=${encodeURIComponent(seriesId)}${goalParam}`)
            .then((res) => res.json())
            .then((json) => {
                if (isMounted && json.success && Array.isArray(json.data)) {
                    setMoreTestSeries(json.data)
                }
            })
            .catch(() => {})

        return () => {
            isMounted = false
        }
    }, [seriesId, selectedGoal?.id, isLoaded, customSeriesPackage?.category])

    // Fallback if initialSeries wasn't provided directly
    useEffect(() => {
        if (customSeriesPackage) {
            setSeriesLoading(false)
            return
        }
        let isMounted = true
        fetch("/api/exam/series/list?includeAll=true")
            .then((res) => res.json())
            .then((json) => {
                if (!isMounted) return
                if (json.success && Array.isArray(json.data)) {
                    const found = json.data.find(
                        (s: any) =>
                            s.id === seriesId ||
                            s.id?.toLowerCase() === seriesId?.toLowerCase() ||
                            s.slug === seriesId ||
                            s.slug?.toLowerCase() === seriesId?.toLowerCase()
                    )
                    if (found) {
                        setCustomSeriesPackage(found)
                        setSeriesNotFound(false)
                    } else {
                        setSeriesNotFound(true)
                    }
                } else {
                    setSeriesNotFound(true)
                }
                setSeriesLoading(false)
            })
            .catch(() => {
                if (isMounted) {
                    setSeriesNotFound(true)
                    setSeriesLoading(false)
                }
            })

        return () => {
            isMounted = false
        }
    }, [seriesId, customSeriesPackage])

    const currentSeries = customSeriesPackage

    // Synchronize breadcrumbs with real package title
    useEffect(() => {
        if (currentSeries?.title && seriesId && typeof window !== "undefined") {
            window.dispatchEvent(
                new CustomEvent("update-breadcrumb-title", {
                    detail: { segment: seriesId, title: currentSeries.title },
                })
            )
        }
    }, [currentSeries?.title, seriesId])

    const [activeTab, setActiveTab] = useState<"all" | "mock" | "pyp">("all")
    const [selectedCategoryChip, setSelectedCategoryChip] = useState<string>("ALL")
    const [showAllTests, setShowAllTests] = useState(false)
    const [isAdded, setIsAdded] = useState(false)
    const [tests, setTests] = useState<TestItem[]>([])
    // Database-backed Pass entitlement (GET /api/pass-status). Never session role.
    const passStatus = usePassStatus()
    const passPending = passStatus.isLoading || passStatus.error
    const { handleBuyNow, isProcessing: isBuyingSeries } = useSamePageBuyNow()
    const {
        isOpen: isPassModalOpen,
        openPassModal,
        closePassModal,
    } = usePassPurchaseModal({
        hasActivePass: passStatus.hasActivePass,
        onSuccess: () => {
            fetchEnrollment()
        },
    })
    const [shareCopied, setShareCopied] = useState(false)
    const [selectedTestToAttempt, setSelectedTestToAttempt] = useState<TestItem | null>(null)

    // Load tests from the database API on mount
    useEffect(() => {
        let isMounted = true

        const loadAllTests = async () => {
            const fetchUserStatus = async () => {
                try {
                    setStatusLoading(true)
                    const userRes = await fetch(`/api/exam/attempt/user-status?seriesId=${encodeURIComponent(seriesId)}`)
                    if (userRes.ok) {
                        const userJson = await userRes.json()
                        if (userJson.success) {
                            if (userJson.data && isMounted) {
                                setTestStatusMap(userJson.data)
                            }
                            if (Array.isArray(userJson.attempts)) {
                                const map: Record<string, string> = {}
                                for (const att of userJson.attempts) {
                                    if (att.testId && att.id && !map[att.testId]) {
                                        map[att.testId] = att.id
                                    }
                                }
                                if (isMounted) setSubmittedAttempts(map)
                            } else if (userJson.data) {
                                const map: Record<string, string> = {}
                                for (const [tId, val] of Object.entries<any>(userJson.data)) {
                                    if (val.latestSubmittedAttemptId) {
                                        map[tId] = val.latestSubmittedAttemptId
                                    }
                                }
                                if (isMounted) setSubmittedAttempts(map)
                            }
                        }
                    }
                } catch (err) {
                    console.warn("Could not fetch user attempt status", err)
                } finally {
                    if (isMounted) setStatusLoading(false)
                }
            }

            const fetchDbTests = async () => {
                const combined: any[] = []
                try {
                    const res = await fetch(`/api/exam/test/list?seriesId=${encodeURIComponent(seriesId)}`)
                    const json = await res.json()
                    if (json.success && Array.isArray(json.data)) {
                        combined.push(...json.data)
                    }
                } catch (apiErr) {
                    console.warn("Could not fetch DB tests", apiErr)
                }

                // Deduplicate by ID
                const seen = new Set<string>()
                const unique: TestItem[] = []
                for (const t of combined) {
                    if (t.id && !seen.has(t.id)) {
                        seen.add(t.id)
                        unique.push({
                            id: t.id,
                            title: t.title,
                            questions: t.questions,
                            marks: t.marks,
                            durationMinutes: t.durationMinutes,
                            languages: t.languages,
                            isFree: t.isFree,
                            attempts: t.attempts,
                            testType: t.testType,
                            isLockedForGuest: Boolean(t.isLockedForGuest),
                            syllabus: t.syllabus || null,
                            syllabusHi: t.syllabusHi || null,
                            order: typeof t.order === "number" ? t.order : 0,
                        })
                    }
                }

                unique.sort((a, b) => {
                    const aFree = a.isFree ? 0 : 1
                    const bFree = b.isFree ? 0 : 1
                    if (aFree !== bFree) return aFree - bFree
                    const aOrder = typeof a.order === "number" ? a.order : 0
                    const bOrder = typeof b.order === "number" ? b.order : 0
                    if (aOrder !== bOrder) return aOrder - bOrder
                    return a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: "base" })
                })

                if (isMounted) {
                    setTests(unique)
                }
            }

            await Promise.all([fetchUserStatus(), fetchDbTests()])
        }

        loadAllTests()
        return () => {
            isMounted = false
        }
    }, [seriesId])

    const isSeriesPriced = checkIsPriced((currentSeries as any)?.price)
    // The right column only holds the Pass promo for unpriced series; on priced
    // series it is shown only when there are recommendations to display.
    const showRightColumn = (!isSeriesPriced && SHOW_PREMIUM_PLAN) || moreTestSeries.length > 0
    const handleBuySeries = () => {
        if (!isSeriesPriced || isBuyingSeries) return
        void handleBuyNow(
            {
                type: "series",
                id: currentSeries?.id || seriesId,
                slug: currentSeries?.slug || seriesId,
                title: seriesData.title || currentSeries?.title || "Test Series",
                price: (currentSeries as any).price,
                isFree: false,
            },
            () => {
                fetchEnrollment()
                router.refresh()
            }
        )
    }

    const handleShare = () => {
        if (typeof window !== "undefined" && navigator?.clipboard) {
            navigator.clipboard.writeText(window.location.href)
            setShareCopied(true)
            setTimeout(() => setShareCopied(false), 2000)
        }
    }

    if (seriesLoading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-4 border-[#00A8FF] border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-500 font-semibold">Loading Test Series...</p>
            </div>
        )
    }

    if (seriesNotFound || !currentSeries) {
        notFound()
    }

    // Data corresponding to the selected series
    const seriesData = {
        title: currentSeries.title,
        examName: currentSeries.examName || currentSeries.category,
        totalTests: currentSeries.totalTests,
        freeTests: currentSeries.freeTests,
        languages: currentSeries.languages,
        highlights: (currentSeries.highlights || []) as string[]
    }
    const displayConfig = normalizeSeriesDisplayConfig(currentSeries.displayConfig)

    const sectionGroups = new Map<string, TestItem[]>()
    for (const test of tests) {
        const key = test.testType === "PREVIOUS_YEAR" ? "pyps" : test.testType || "tests"
        sectionGroups.set(key, [...(sectionGroups.get(key) || []), test])
    }
    const testSections: TestSection[] = Array.from(sectionGroups, ([id, list]) => ({
        id,
        title: id === "pyps" ? "Previous Year Papers" : (TEST_TYPE_LABELS[id] || id.replaceAll("_", " ")),
        count: list.length,
        tests: list,
    }))

    const mockTestsCount = tests.filter((t) => t.testType !== "PREVIOUS_YEAR").length
    const pypTestsCount = tests.filter((t) => t.testType === "PREVIOUS_YEAR").length
    const firstFreeTest = tests.find((t) => t.isFree || (t as any).accessMode === "FREE")
    const hasAccess = isEnrolled || Boolean(passStatus.hasActivePass)

    // Sections scoped by active tab
    const tabSections = testSections.filter((section) => {
        if (activeTab === "pyp") return section.id === "pyps"
        if (activeTab === "mock") return section.id !== "pyps"
        return true
    })

    // Sections scoped by selected category chip
    const visibleSections =
        selectedCategoryChip === "ALL"
            ? tabSections
            : tabSections.filter((s) => s.id === selectedCategoryChip)

    const allVisibleTestsCount = visibleSections.reduce((sum, s) => sum + s.tests.length, 0)
    const MAX_INITIAL_ROWS = 10
    let remainingBudget = showAllTests ? Number.POSITIVE_INFINITY : MAX_INITIAL_ROWS

    const seenFeatures = new Set<string>()
    const rawFeatures: string[] = [
        ...(Array.isArray(currentSeries.keyFeatures) ? currentSeries.keyFeatures : []),
        ...seriesData.highlights,
    ]
    const allFeaturePoints: string[] = []
    for (const feat of rawFeatures) {
        if (typeof feat !== "string") continue
        const trimmed = feat.trim()
        const key = trimmed.toLowerCase()
        if (!trimmed || seenFeatures.has(key)) continue
        seenFeatures.add(key)
        allFeaturePoints.push(trimmed)
    }
    const topFourFeatures = allFeaturePoints.slice(0, 4)
    const extraFeatures = allFeaturePoints.slice(4)

    return (
        <div className="w-full max-w-full min-w-0 overflow-x-hidden pb-36 lg:pb-12">
            {/* Unified 2-Column Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                {/* Left Column: Header Card, Journey Band, Tests List, Extended Details */}
                <div className={`space-y-4 sm:space-y-5 min-w-0 ${showRightColumn ? "lg:col-span-8" : "lg:col-span-12"}`}>
                    {/* Header Hero Card */}
                    <div className="bg-card border border-border rounded-2xl sm:rounded-3xl shadow-xs overflow-hidden">
                        {/* Top ribbon + badge (editable in studio) */}
                        {(displayConfig.hero.ribbonText || displayConfig.hero.badgeText) && (
                            <div className="flex items-start justify-between gap-2">
                                {displayConfig.hero.ribbonText ? (
                                    <span
                                        data-testid="series-ribbon"
                                        className="inline-flex items-center rounded-br-2xl bg-teal-500 px-4 py-1.5 text-[11px] font-black uppercase tracking-widest text-white shadow-xs"
                                    >
                                        {displayConfig.hero.ribbonText}
                                    </span>
                                ) : (
                                    <span aria-hidden="true" />
                                )}
                                {displayConfig.hero.badgeText ? (
                                    <span
                                        data-testid="series-badge"
                                        className="mr-4 mt-3 inline-flex items-center rounded-full bg-amber-400 px-3 py-1 text-[11px] font-black uppercase tracking-wide text-amber-950 shadow-xs"
                                    >
                                        {displayConfig.hero.badgeText}
                                    </span>
                                ) : null}
                            </div>
                        )}

                        <div className="p-4 sm:p-5 space-y-3 sm:space-y-3.5">
                            {/* Title */}
                            <h1 className="text-[22px] leading-[28px] sm:text-2xl font-black text-foreground tracking-tight break-words font-devanagari">
                                {seriesData.title}
                            </h1>

                            {/* Visual Banner */}
                            {currentSeries.bannerUrl && (
                                <div className="w-full h-44 sm:h-56 md:h-64 rounded-2xl overflow-hidden border border-border shadow-xs relative">
                                    <Image
                                        src={currentSeries.bannerUrl}
                                        alt={seriesData.title}
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 66vw"
                                        className="object-cover"
                                    />
                                </div>
                            )}

                            {/* Key Stats Strip (real DB values only) */}
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                                <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 text-foreground border border-border">
                                    {seriesData.totalTests} {seriesData.totalTests === 1 ? "Total Test" : "Total Tests"}
                                </span>
                                {seriesData.freeTests > 0 && (
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25 px-2.5 py-1 font-extrabold">
                                        {seriesData.freeTests} {seriesData.freeTests === 1 ? "FREE TEST" : "FREE TESTS"}
                                    </span>
                                )}
                                {seriesData.languages && (
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-accent text-accent-foreground border border-primary/20 px-2.5 py-1">
                                        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                        <span>{seriesData.languages}</span>
                                    </span>
                                )}
                            </div>

                            {/* Highlights as star bullets */}
                            {seriesData.highlights.length > 0 && (
                                <ul data-testid="series-highlights" className="space-y-2.5 pt-1">
                                    {seriesData.highlights.map((point, idx) => (
                                        <li key={idx} className="flex items-start gap-2.5 min-w-0 text-xs sm:text-sm text-foreground">
                                            <Star
                                                className="h-4 w-4 sm:h-[18px] sm:w-[18px] shrink-0 mt-0.5 text-amber-500 fill-amber-100 dark:fill-amber-900/40"
                                                aria-hidden="true"
                                            />
                                            <span className="leading-relaxed break-words">{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {/* Pricing + EXPLORE / BUY NOW */}
                            <div className="pt-3.5 border-t border-border space-y-3">
                                <EnrollButton
                                    seriesId={seriesId}
                                    seriesTitle={seriesData.title}
                                    isFree={currentSeries?.isFree ?? (currentSeries?.isPro ? false : true)}
                                    price={(currentSeries as any)?.price ?? null}
                                    originalPrice={(currentSeries as any)?.originalPrice ?? null}
                                    size="lg"
                                    onEnrolled={fetchEnrollment}
                                    hidePolicyLinks
                                    discountLabel={resolveDiscountLabel(
                                        displayConfig.hero,
                                        (currentSeries as any)?.price ?? null,
                                        (currentSeries as any)?.originalPrice ?? null
                                    )}
                                    secondaryAction={
                                        displayConfig.hero.exploreLabel ? (
                                            <a
                                                href="#series-tests"
                                                data-testid="series-explore-btn"
                                                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border-2 border-teal-500/60 px-5 py-2.5 text-xs sm:text-sm font-black uppercase tracking-wide text-teal-600 hover:bg-teal-50 dark:border-sky-500/60 dark:text-sky-300 dark:hover:bg-sky-950/40 transition-colors"
                                            >
                                                {displayConfig.hero.exploreLabel}
                                            </a>
                                        ) : undefined
                                    }
                                />

                                <div className="flex flex-wrap items-center gap-2.5">
                                    {!session?.user && firstFreeTest && (
                                        <Link
                                            href={`/test-series/${seriesId}/instructions?testId=${encodeURIComponent(firstFreeTest.id)}`}
                                            className="min-h-[44px] px-4 py-2 rounded-xl border border-border bg-card text-primary hover:bg-muted font-semibold text-xs sm:text-sm transition-colors inline-flex items-center gap-1.5"
                                        >
                                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Start free test</span>
                                        </Link>
                                    )}

                                    <button
                                        type="button"
                                        onClick={handleShare}
                                        className="min-h-[44px] px-4 py-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted font-semibold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center gap-2"
                                    >
                                        <Share2 className="h-4 w-4 text-primary" aria-hidden="true" />
                                        <span>{shareCopied ? "Link Copied!" : "Share"}</span>
                                    </button>

                                    {canCreate && (
                                        <Link
                                            href={`/teacher/test-series/create?seriesId=${seriesId}&category=${encodeURIComponent(currentSeries.category)}`}
                                            className="min-h-[44px] px-4 py-2 rounded-xl bg-primary hover:bg-teal-600 text-primary-foreground font-semibold text-xs sm:text-sm transition-colors inline-flex items-center gap-2"
                                        >
                                            <Plus className="h-4 w-4" aria-hidden="true" />
                                            <span>Create Test in Studio</span>
                                        </Link>
                                    )}
                                </div>
                                {!(currentSeries?.isFree ?? (currentSeries?.isPro ? false : true)) && !(isEnrolled || passStatus.hasActivePass) && (
                                    <CheckoutPolicyLinks
                                        prefix={
                                            isSeriesPriced
                                                ? "Purchasing means you agree to our"
                                                : "Getting the Pass means you agree to our"
                                        }
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Colorful embedded six-step journey band (per-series editable in studio) */}
                    <SeriesJourneyStrip config={displayConfig.journey} />

                    {/* TESTS LIST — placed after Journey Band (marketing details stay below) */}
                    <section id="series-tests" className="space-y-3 scroll-mt-24" data-testid="series-tests-section">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-[18px] leading-[24px] font-bold text-foreground tracking-tight">
                                Tests ({tests.length > 0 ? tests.length : seriesData.totalTests})
                            </h2>
                            {canCreate && (
                                <Link
                                    href={`/teacher/test-series/create?seriesId=${currentSeries.id}&category=${encodeURIComponent(currentSeries.category)}`}
                                    className="min-h-[44px] sm:min-h-[36px] px-3.5 rounded-xl bg-primary hover:bg-teal-600 text-primary-foreground font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
                                >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Add Test to this Series</span>
                                </Link>
                            )}
                        </div>

                        {/* Tabs with counts: All / Full Tests / PYPs */}
                        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab("all")
                                    setSelectedCategoryChip("ALL")
                                    setShowAllTests(false)
                                }}
                                aria-pressed={activeTab === "all"}
                                className={chipClassName(activeTab === "all")}
                            >
                                All ({tests.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab("mock")
                                    setSelectedCategoryChip("ALL")
                                    setShowAllTests(false)
                                }}
                                aria-pressed={activeTab === "mock"}
                                className={chipClassName(activeTab === "mock")}
                            >
                                Full Tests ({mockTestsCount})
                            </button>
                            {(pypTestsCount > 0 || activeTab === "pyp") && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveTab("pyp")
                                        setSelectedCategoryChip("ALL")
                                        setShowAllTests(false)
                                    }}
                                    aria-pressed={activeTab === "pyp"}
                                    className={chipClassName(activeTab === "pyp")}
                                >
                                    PYPs ({pypTestsCount})
                                </button>
                            )}
                        </div>

                        {/* Category chips with counts */}
                        {tabSections.length > 1 && (
                            <ChipScroller ariaLabel="Test categories">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedCategoryChip("ALL")
                                        setShowAllTests(false)
                                    }}
                                    aria-pressed={selectedCategoryChip === "ALL"}
                                    className={chipClassName(selectedCategoryChip === "ALL")}
                                >
                                    All Categories ({tabSections.reduce((s, sec) => s + sec.count, 0)})
                                </button>
                                {tabSections.map((section) => (
                                    <button
                                        key={section.id}
                                        type="button"
                                        onClick={() => {
                                            setSelectedCategoryChip(section.id)
                                            setShowAllTests(false)
                                        }}
                                        aria-pressed={selectedCategoryChip === section.id}
                                        className={chipClassName(selectedCategoryChip === section.id)}
                                    >
                                        {section.title} ({section.count})
                                    </button>
                                ))}
                            </ChipScroller>
                        )}

                        {/* Test Sections (first 10 rows shown, View more / View less toggle) */}
                        <div className="space-y-3">
                            {visibleSections.map((section) => {
                                if (remainingBudget <= 0) return null
                                const slicedTests = section.tests.slice(0, remainingBudget)
                                remainingBudget -= slicedTests.length
                                if (slicedTests.length === 0) return null

                                return (
                                    <div
                                        key={section.id}
                                        className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs"
                                    >
                                        <div className="px-4 py-2.5 flex items-center gap-2 border-b border-border bg-muted/40">
                                            <div className="w-2 h-2 rounded-full shrink-0 bg-primary" aria-hidden="true" />
                                            <h3 className="text-xs sm:text-sm font-bold text-foreground uppercase tracking-wider">
                                                {section.title} ({section.count})
                                            </h3>
                                        </div>

                                        <div className="divide-y divide-border">
                                            {slicedTests.map((test) => (
                                                <TestCardItem
                                                    key={test.id}
                                                    test={test}
                                                    currentSeries={currentSeries}
                                                    submittedAttempts={submittedAttempts}
                                                    session={session}
                                                    testStatusMap={testStatusMap}
                                                    statusLoading={statusLoading}
                                                    isEnrolled={isEnrolled}
                                                    enrollmentLoading={enrollmentLoading}
                                                    hasActivePass={passStatus.hasActivePass}
                                                    setIsPassModalOpen={(open) => (open ? openPassModal() : closePassModal())}
                                                    onBuySeries={handleBuySeries}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )
                            })}

                            {allVisibleTestsCount > MAX_INITIAL_ROWS && (
                                <div className="flex justify-center pt-1">
                                    <button
                                        type="button"
                                        onClick={() => setShowAllTests((prev) => !prev)}
                                        className="min-h-[44px] px-5 rounded-xl border border-border bg-card text-primary hover:bg-muted text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5"
                                    >
                                        <span>
                                            {showAllTests
                                                ? "View less"
                                                : `View more (${allVisibleTestsCount - MAX_INITIAL_ROWS})`}
                                        </span>
                                        <ChevronDown
                                            className={`h-4 w-4 transition-transform ${showAllTests ? "rotate-180" : ""}`}
                                            aria-hidden="true"
                                        />
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>

                    {Boolean(currentSeries.isGated && !session?.user?.id) && (
                        <div className="mt-4">
                            <AuthwallGate
                                title={currentSeries.gateTitle}
                                subtitle={currentSeries.gateSubtitle}
                                moduleName="Test Series"
                                totalItemsCount={currentSeries.totalTests}
                                previewCount={currentSeries.freeTests}
                                effectivePercentage={currentSeries.previewPercentage}
                            />
                        </div>
                    )}

                    {/* 4-item Benefits Icon Row + Collapsible Description */}
                    {(topFourFeatures.length > 0 || currentSeries.description?.trim()) && (
                        <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-4">
                            {topFourFeatures.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                    {topFourFeatures.map((feat: string, idx: number) => {
                                        const Icons = [Award, Shield, BookOpen, Sparkles]
                                        const Icon = Icons[idx % Icons.length]
                                        return (
                                            <div
                                                key={idx}
                                                className="flex flex-col items-start gap-1.5 p-3 rounded-xl bg-muted/40 border border-border"
                                            >
                                                <Icon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                                                <span className="text-xs font-semibold text-foreground leading-snug line-clamp-2">
                                                    {feat}
                                                </span>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}

                            {currentSeries.description?.trim() && (
                                <div className="text-[13px] sm:text-sm text-muted-foreground leading-relaxed font-devanagari">
                                    <ExpandableText text={currentSeries.description} maxLines={3} />
                                </div>
                            )}
                        </section>
                    )}

                    {/* About, Exam Pattern / Syllabus & Details Accordion at Bottom */}
                    {(currentSeries.syllabus?.trim() || currentSeries.whyThisSeries?.trim() || extraFeatures.length > 0) && (
                        <section className="space-y-2.5" aria-label="Test series details">
                            {currentSeries.syllabus?.trim() && (
                                <details className="group rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
                                    <summary className="flex items-center justify-between gap-2 px-4 py-3.5 min-h-[48px] cursor-pointer list-none font-bold text-sm text-foreground hover:bg-muted/40 transition-colors">
                                        <span className="flex items-center gap-2">
                                            <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                                            <span>About, Syllabus &amp; Exam Pattern</span>
                                        </span>
                                        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                                    </summary>
                                    <div className="px-4 pb-4 pt-1 border-t border-border text-xs sm:text-sm text-foreground leading-relaxed">
                                        <ExpandableText text={currentSeries.syllabus} maxLines={6} />
                                    </div>
                                </details>
                            )}

                            {extraFeatures.length > 0 && (
                                <details className="group rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
                                    <summary className="flex items-center justify-between gap-2 px-4 py-3.5 min-h-[48px] cursor-pointer list-none font-bold text-sm text-foreground hover:bg-muted/40 transition-colors">
                                        <span className="flex items-center gap-2">
                                            <Award className="h-4 w-4 text-primary" aria-hidden="true" />
                                            <span>All Key Features ({allFeaturePoints.length})</span>
                                        </span>
                                        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                                    </summary>
                                    <div className="px-4 pb-4 pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {allFeaturePoints.map((feat: string, idx: number) => (
                                            <div key={idx} className="flex items-start gap-2 text-xs text-foreground">
                                                <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                                                <span className="leading-relaxed">{feat}</span>
                                            </div>
                                        ))}
                                    </div>
                                </details>
                            )}

                            {currentSeries.whyThisSeries?.trim() && (
                                <details className="group rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
                                    <summary className="flex items-center justify-between gap-2 px-4 py-3.5 min-h-[48px] cursor-pointer list-none font-bold text-sm text-foreground hover:bg-muted/40 transition-colors">
                                        <span className="flex items-center gap-2">
                                            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                                            <span>Why Choose This Test Series &amp; FAQs</span>
                                        </span>
                                        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                                    </summary>
                                    <div className="px-4 pb-4 pt-3 border-t border-border">
                                        <WhyChooseGrid whyThisSeries={currentSeries.whyThisSeries} />
                                    </div>
                                </details>
                            )}
                        </section>
                    )}
                </div>

                {/* Right Sticky Column (Pass card + More Testseries for you) */}
                {showRightColumn && (
                <div className="lg:col-span-4 self-start space-y-5 lg:sticky lg:top-4 min-w-0">
                    {SHOW_PREMIUM_PLAN && !isSeriesPriced && !passStatus.hasActivePass && (
                    <div className="bg-gradient-to-b from-[#003B73] via-[#005B96] to-[#00A896] text-white rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden border border-white/10">
                        <div className="mb-3">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-700 text-white uppercase tracking-wider shadow-xs">
                                NEW
                            </span>
                        </div>

                        <div className="space-y-1.5 mb-4">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                                <span className="text-lg sm:text-xl font-black tracking-tight text-white">AspirantBook</span>
                                <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-xs text-[10px] font-black tracking-widest uppercase">
                                    PASS
                                </span>
                            </div>
                            <h3 className="text-sm sm:text-base font-extrabold text-white leading-snug">
                                Unlock All Test Series of All Exams with Pass!
                            </h3>
                        </div>

                        <div className="space-y-2 text-xs font-semibold text-white/95 pb-4 border-b border-white/20">
                            <div className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-[#00D084] stroke-[3]" />
                                <span>Mock Tests</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-[#00D084] stroke-[3]" />
                                <span>Live Tests</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-[#00D084] stroke-[3]" />
                                <span>Study Notes</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-[#00D084] stroke-[3]" />
                                <span>Doubt Support</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-[#00D084] stroke-[3]" />
                                <span>PYPs</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-[#00D084] stroke-[3]" />
                                <span>Re-Attempt Mode</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-[#00D084] stroke-[3]" />
                                <span>Unlimited Practice</span>
                            </div>
                        </div>

                        <button
                            onClick={(e) => openPassModal(e.currentTarget)}
                            disabled={passPending}
                            aria-busy={passPending}
                            className={`w-full mt-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm shadow-md transition-all active:scale-[0.99] text-center min-h-[44px] flex items-center justify-center gap-1.5 ${passPending ? "opacity-70 cursor-wait" : "cursor-pointer"}`}
                        >
                            <span>{passPending ? "Checking access…" : "Get Pass"}</span>
                        </button>
                    </div>
                    )}

                    {/* Right Sidebar: "More Test Series for you" (Filtered by target goal) */}
                    {moreTestSeries.length > 0 && (
                        <div className="space-y-3">
                            <h3 className="text-sm sm:text-base font-black text-foreground tracking-tight">
                                More Test Series for you
                            </h3>

                            <div className="space-y-2.5">
                                {moreTestSeries.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        className="block p-3.5 sm:p-4 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all group"
                                    >
                                        <div className="flex items-center justify-between gap-3 min-w-0">
                                            <div className="space-y-1 min-w-0 flex-1">
                                                <h4 className="text-xs sm:text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug break-words">
                                                    {item.title}
                                                </h4>
                                                <p className="text-[11px] text-muted-foreground truncate">
                                                    <span>{item.totalTests} {item.totalTests === 1 ? "Total Test" : "Total Tests"}</span>
                                                    {item.freeTests > 0 && (
                                                        <>
                                                            <span className="mx-1.5">•</span>
                                                            <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                                                                {item.freeTests} {item.freeTests === 1 ? "Free Test" : "Free Tests"}
                                                            </span>
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 flex-shrink-0" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                )}
            </div>

            {/* Test Simulation / Start Test Dialog */}
            {selectedTestToAttempt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in-0">
                    <div className="bg-white dark:bg-[#071d33] border border-gray-200 dark:border-gray-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                                    Live Test Simulation
                                </span>
                                <h3 className="text-lg font-black text-gray-900 dark:text-white leading-tight">
                                    {selectedTestToAttempt.title}
                                </h3>
                            </div>
                            <button
                                onClick={() => setSelectedTestToAttempt(null)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-gray-800 text-center">
                            <div>
                                <span className="text-[10px] text-gray-400 font-bold uppercase">Questions</span>
                                <p className="text-base font-black text-gray-900 dark:text-white">
                                    {selectedTestToAttempt.questions}
                                </p>
                            </div>
                            <div>
                                <span className="text-[10px] text-gray-400 font-bold uppercase">Total Marks</span>
                                <p className="text-base font-black text-gray-900 dark:text-white">
                                    {selectedTestToAttempt.marks}
                                </p>
                            </div>
                            <div>
                                <span className="text-[10px] text-gray-400 font-bold uppercase">Time Limit</span>
                                <p className="text-base font-black text-gray-900 dark:text-white">
                                    {selectedTestToAttempt.durationMinutes} Mins
                                </p>
                            </div>
                        </div>

                        <div className="space-y-2 text-xs text-gray-600 dark:text-gray-300">
                            <p className="font-bold text-gray-800 dark:text-gray-200">General Guidelines:</p>
                            <ul className="space-y-1 list-disc pl-4 text-gray-500 dark:text-gray-400">
                                <li>Each question carries 1 mark. Negative marking applies as per official exam guidelines.</li>
                                <li>The test will automatically submit once time limit expires.</li>
                                <li>You can switch between English and Hindi during the examination.</li>
                            </ul>
                        </div>

                        <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                            <button
                                onClick={() => setSelectedTestToAttempt(null)}
                                className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-bold text-xs"
                            >
                                Cancel
                            </button>
                            <Link
                                href={`/test-series/${seriesId}/instructions?testId=${encodeURIComponent(selectedTestToAttempt?.id ?? "")}`}
                                className="flex-1 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs text-center shadow-md transition-colors"
                            >
                                Start Test Now →
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* Pass Membership Modal (Premium only) */}
            {SHOW_PREMIUM_PLAN && (
                <PassPurchaseModal
                    isOpen={isPassModalOpen}
                    onClose={closePassModal}
                    onSuccess={fetchEnrollment}
                />
            )}

            {/* Mobile Sticky Action Bar above bottom nav (hidden when user already has access).
                Priced series shows price + Buy Now (distinct testIds so hero keeps count=1).
                Unpriced series keeps the existing Get Pass / Enroll bar. */}
            {!hasAccess && (
                isSeriesPriced ? (
                    <div
                        data-testid="mobile-sticky-buy-bar"
                        className="sm:hidden fixed bottom-[calc(5.125rem+env(safe-area-inset-bottom,0px))] left-0 right-0 px-3 py-2.5 bg-card/95 backdrop-blur-md border-t border-border z-30 shadow-md flex items-center justify-between gap-3 select-none"
                    >
                        <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-1.5 flex-wrap">
                                <span className="text-base font-bold text-foreground">
                                    ₹{(currentSeries as any).price}
                                </span>
                                {(currentSeries as any).originalPrice &&
                                    (currentSeries as any).originalPrice > (currentSeries as any).price && (
                                        <>
                                            <span className="text-xs text-muted-foreground line-through">
                                                ₹{(currentSeries as any).originalPrice}
                                            </span>
                                            <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 rounded px-1 py-0.5">
                                                {Math.round(
                                                    (((currentSeries as any).originalPrice - (currentSeries as any).price) /
                                                        (currentSeries as any).originalPrice) *
                                                        100
                                                )}
                                                % OFF
                                            </span>
                                        </>
                                    )}
                            </div>
                            <p className="text-[11px] text-muted-foreground truncate">
                                {seriesData.totalTests} {seriesData.totalTests === 1 ? "test included" : "tests included"}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleBuySeries}
                            disabled={isBuyingSeries}
                            data-testid="mobile-sticky-buy-btn"
                            className="shrink-0 min-h-[44px] px-5 rounded-xl bg-primary hover:bg-teal-600 text-primary-foreground text-xs font-bold shadow-xs transition-colors disabled:opacity-60"
                        >
                            {isBuyingSeries ? "Opening..." : "Buy Now"}
                        </button>
                    </div>
                ) : (
                    <div
                        data-testid="mobile-sticky-pass-bar"
                        className="sm:hidden fixed bottom-[calc(5.125rem+env(safe-area-inset-bottom,0px))] left-0 right-0 p-3 bg-card/95 backdrop-blur-md border-t border-border z-30 shadow-md flex items-center justify-between gap-3 select-none"
                    >
                        <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold truncate text-foreground">
                                {seriesData.title}
                            </div>
                            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                                {seriesData.freeTests > 0
                                    ? `${seriesData.freeTests} ${seriesData.freeTests === 1 ? "Free Test Available" : "Free Tests Available"}`
                                    : `${seriesData.totalTests} ${seriesData.totalTests === 1 ? "Test Included" : "Tests Included"}`}
                            </div>
                        </div>
                        <div className="shrink-0">
                            <EnrollButton
                                seriesId={seriesId}
                                seriesTitle={seriesData.title}
                                isFree={currentSeries?.isFree ?? (currentSeries?.isPro ? false : true)}
                                price={(currentSeries as any)?.price ?? null}
                                originalPrice={(currentSeries as any)?.originalPrice ?? null}
                                size="sm"
                                onEnrolled={fetchEnrollment}
                                hidePolicyLinks
                            />
                        </div>
                    </div>
                )
            )}

            <AuthwallUnlockToast />
        </div>
    )
}
