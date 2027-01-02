"use client"

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react"
import Link from "next/link"
import {
    Search,
    Settings,
    Menu,
    X,
    Sun,
    Moon,
    BookOpen,
    Maximize2,
    Minimize2,
    Printer,
    ChevronLeft,
    PanelLeftClose,
    PanelLeftOpen,
    MessageCircle,
} from "lucide-react"
import { useTheme, type Theme } from "@/components/providers/ThemeProvider"
import { whatsappSupportHref } from "@/components/layout/WhatsAppButton"
import { useSession } from "next-auth/react"
import { useMobileAuth } from "@/components/auth/MobileAuthContext"
import { PrintBrandOverlay } from "@/components/pdf/PrintBrandOverlay"
import { RoseraRenderer, isFullDocumentHtml, sanitizeSectionId, type TutorialSectionItem } from "./RoseraRenderer"
import { inlineFmt } from "@/lib/rosera/inline"
import { AuthwallGate } from "@/components/authwall/AuthwallGate"
import { AuthwallUnlockToast } from "@/components/authwall/AuthwallUnlockToast"
import { ShareBar } from "@/components/social/ShareBar"
import { deriveLessonSlug } from "@/lib/tutorials/lesson-slug"
import "./rosera.css"

interface Lesson {
    id: string
    title: string
    content: string
    order: number
    duration?: number
    durationText?: string
}

interface Chapter {
    id: string
    title: string
    order: number
    lessons: Lesson[]
}

interface AspirantbookTutorialViewProps {
    course: {
        id: string
        title: string
        slug: string
        description?: string
        technology?: string
        difficulty?: string
        duration?: number
        rating?: number
        enrollmentCount?: number
        prerequisites?: string[]
        isPremium?: boolean
        metadataJson?: string | null
        theme?: any
        schemaVersion?: number
    }
    chapters: Chapter[]
    isEditor?: boolean
    initialActiveLessonId?: string
    onSwitchToStudio?: () => void
    relatedTutorials?: Array<{
        id: string
        slug: string
        title: string
        description?: string | null
        technology?: string | null
    }>
    extractedHeadings?: Array<{ level: 2 | 3; text: string; id?: string }>
}

interface ChapterIndexContentProps {
    courseSlug: string
    courseTitle: string
    searchQuery: string
    setSearchQuery: (q: string) => void
    searchInputRef?: React.RefObject<HTMLInputElement | null>
    activeId: string
    filteredChapters: Chapter[]
    totalLessonsInCourse: number
    doneMap: Record<string, boolean>
    sections: TutorialSectionItem[]
    activeSectionId: string | null
    onSelectSection: (section: TutorialSectionItem) => void
    onSelectOverview: () => void
    onSelectLesson: (lessonId: string, isLocked: boolean) => void
    activeItemRef?: React.RefObject<HTMLButtonElement | null>
    cCard: string
    cInk: string
    cGreen: string
    cSoft: string
    cPrimary: string
    prefixId?: string
}

function ChapterIndexContent({
    courseSlug,
    courseTitle,
    searchQuery,
    setSearchQuery,
    searchInputRef,
    activeId,
    filteredChapters,
    totalLessonsInCourse,
    doneMap,
    sections,
    activeSectionId,
    onSelectSection,
    onSelectOverview,
    onSelectLesson,
    activeItemRef,
    cCard,
    cInk,
    cGreen,
    cSoft,
    cPrimary,
    prefixId = "nav",
}: ChapterIndexContentProps) {
    const q = searchQuery.toLowerCase().trim()
    const filteredSections = q
        ? sections.filter((sec) => sec.label.toLowerCase().includes(q))
        : sections

    // Compute sequential numbering for major (level 2) topics across the unfiltered list
    const majorIndexById = new Map<string, number>()
    let runningNumber = 0
    for (const sec of sections) {
        if (sec.level !== 3) {
            runningNumber += 1
            majorIndexById.set(sec.id, runningNumber)
        }
    }

    const showChaptersList = totalLessonsInCourse > 1

    return (
        <div className="flex flex-col h-full min-h-0">
            <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
                {/* Real-time Search input (Cmd/Ctrl+K) */}
                <div className="relative">
                    <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search topics..."
                        aria-label="Search topics"
                        className="w-full text-xs font-medium px-3 py-2 pl-8 pr-12 rounded-lg border border-border bg-background/70 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[38px]"
                    />
                    <Search className="absolute left-2.5 top-3 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                    <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground bg-muted rounded border border-border absolute right-2 top-2 pointer-events-none">
                        ⌘K
                    </kbd>
                </div>

                {/* Numbered Topics / Sub-topics Outline from HTML Module */}
                {sections.length > 0 && activeId !== "overview" && (
                    <div className="space-y-1" data-testid={`${prefixId}-topics-outline`}>
                        <div className="flex items-center justify-between px-2 pt-1 pb-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                Contents
                            </span>
                            <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                                {sections.filter((s) => s.level !== 3).length} topics
                            </span>
                        </div>

                        {filteredSections.length > 0 ? (
                            <div className="space-y-0.5">
                                {filteredSections.map((sec) => {
                                    const isSubTopic = sec.level === 3
                                    const isActive = activeSectionId === sec.id
                                    const topicNum = majorIndexById.get(sec.id)

                                    return (
                                        <button
                                            key={`${prefixId}-sec-${sec.id}`}
                                            type="button"
                                            onClick={() => onSelectSection(sec)}
                                            aria-current={isActive ? "location" : undefined}
                                            className={`group relative w-full text-left flex items-center gap-2 rounded-lg py-2 pr-2.5 text-xs leading-snug transition-colors cursor-pointer min-h-[36px] ${
                                                isSubTopic ? "pl-7" : "pl-2.5"
                                            } ${
                                                isActive
                                                    ? "bg-primary/10 text-foreground font-semibold"
                                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/70 font-medium"
                                            }`}
                                        >
                                            {isActive && (
                                                <span
                                                    aria-hidden="true"
                                                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-primary"
                                                />
                                            )}
                                            {!isSubTopic && topicNum !== undefined && (
                                                <span
                                                    className={`inline-flex items-center justify-center w-5 h-5 rounded-md text-[10px] font-bold tabular-nums shrink-0 ${
                                                        isActive
                                                            ? "bg-primary text-primary-foreground"
                                                            : "bg-muted text-muted-foreground group-hover:text-foreground"
                                                    }`}
                                                >
                                                    {topicNum}
                                                </span>
                                            )}
                                            {isSubTopic && (
                                                <span
                                                    aria-hidden="true"
                                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                                        isActive ? "bg-primary" : "bg-border"
                                                    }`}
                                                />
                                            )}
                                            <span className="truncate">{sec.label}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        ) : (
                            <p className="px-2 py-2 text-xs text-muted-foreground">
                                No matching topics.
                            </p>
                        )}
                    </div>
                )}

                {/* Course Overview Link (multi-lesson tutorials) */}
                {showChaptersList && (
                    <div className="pt-1">
                        <Link
                            href={`/tutorials/${courseSlug}`}
                            onClick={onSelectOverview}
                            className={`asp-nv ${activeId === "overview" ? "active" : ""}`}
                        >
                            <span className="text-base">📖</span>
                            <span>Course Overview &amp; Roadmap</span>
                        </Link>
                    </div>
                )}

                {/* PHASES & CHAPTERS HIERARCHY (multi-lesson tutorials, or single-lesson fallback before sections load) */}
                {(showChaptersList || sections.length === 0) && (
                    <div className="space-y-4">
                        {filteredChapters.map((ch, pIdx) => {
                            const phaseLessons = ch.lessons || []

                            return (
                                <div key={ch.id || `${prefixId}-phase-${pIdx}`} className="space-y-1">
                                    <h5
                                        style={{ color: cGreen }}
                                        className="aspirantbook-head font-bold text-[11px] uppercase tracking-wider px-2 pt-2 pb-1"
                                    >
                                        {ch.title}
                                    </h5>

                                    <div className="space-y-0.5">
                                        {phaseLessons.map((l) => {
                                            const isSelected = activeId === l.id
                                            const isDone = Boolean(doneMap[l.id])

                                            let isComingSoon = false
                                            try {
                                                const parsed = JSON.parse(l.content)
                                                if (parsed?.blocks?.[0]?.content?.includes("scheduled for an upcoming release")) {
                                                    isComingSoon = true
                                                }
                                            } catch {}

                                            const isItemGated = Boolean((l as any).isLockedForGuest || (ch as any)?.isLockedForGuest)
                                            const isFullyLocked = isItemGated && ((l as any).effectivePercentage === 0 || (ch as any)?.effectivePercentage === 0)

                                            return (
                                                <Link
                                                    key={`${prefixId}-${l.id}`}
                                                    href={isComingSoon ? `/tutorials/${courseSlug}` : `/tutorials/${courseSlug}/${deriveLessonSlug(l)}`}
                                                    onClick={() => {
                                                        if (!isComingSoon) {
                                                            onSelectLesson(l.id, false)
                                                        }
                                                    }}
                                                    className={`asp-nv ${isSelected ? "active" : ""} ${isComingSoon ? "disabled pointer-events-none opacity-60" : ""}`}
                                                    title={isComingSoon ? "Coming in a later phase" : isFullyLocked ? "Locked chapter — sign in to unlock" : l.title}
                                                >
                                                    <span className="truncate pr-1">{l.title}</span>
                                                    {isDone && !isComingSoon && (
                                                        <span
                                                            style={{ color: cGreen }}
                                                            className="ml-auto font-extrabold text-sm flex-shrink-0"
                                                        >
                                                            ✔
                                                        </span>
                                                    )}
                                                    {isFullyLocked && (
                                                        <span className="ml-auto text-xs opacity-70 flex-shrink-0" title="Locked content">
                                                            🔒
                                                        </span>
                                                    )}
                                                </Link>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* Low-profile Sidebar Footer: WhatsApp Mentor Help (replaces floating button) */}
            <div className="pt-3 mt-3 border-t border-border shrink-0">
                <a
                    href={whatsappSupportHref(`Hi AspirantBook team, I have a question on "${courseTitle}".`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors min-h-[38px]"
                >
                    <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">Ask a Mentor / WhatsApp Help</span>
                </a>
            </div>
        </div>
    )
}

export function AspirantbookTutorialView({
    course,
    chapters,
    isEditor = false,
    initialActiveLessonId,
    onSwitchToStudio,
    relatedTutorials = [],
    extractedHeadings = [],
}: AspirantbookTutorialViewProps) {
    const totalLessonsInCourse = useMemo(
        () => chapters.reduce((acc, ch) => acc + (ch.lessons?.length || 0), 0),
        [chapters]
    )
    const isSingleLessonCourse = totalLessonsInCourse === 1
    const firstLessonId = chapters[0]?.lessons?.[0]?.id

    const [searchQuery, setSearchQuery] = useState("")
    const [activeId, setActiveId] = useState<string>(
        initialActiveLessonId || (isSingleLessonCourse && firstLessonId ? firstLessonId : "overview")
    )
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
    const [focusMode, setFocusMode] = useState(false)
    const searchInputRef = useRef<HTMLInputElement | null>(null)

    useEffect(() => {
        try {
            const saved = localStorage.getItem("ts_tutorial_sidebar_collapsed")
            if (saved === "true") setIsSidebarCollapsed(true)
        } catch {}
    }, [])

    // Cmd/Ctrl+K focuses the sidebar search input (opening sidebar if collapsed)
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault()
                setFocusMode(false)
                setIsSidebarCollapsed(false)
                setTimeout(() => searchInputRef.current?.focus(), 40)
            }
        }
        window.addEventListener("keydown", handleKey)
        return () => window.removeEventListener("keydown", handleKey)
    }, [])

    const toggleSidebarCollapsed = useCallback(() => {
        setIsSidebarCollapsed((prev) => {
            const next = !prev
            try {
                localStorage.setItem("ts_tutorial_sidebar_collapsed", String(next))
            } catch {}
            return next
        })
    }, [])

    // Mobile / Tablet Drawer State (< 1024px)
    const [isDrawerOpen, setIsDrawerOpen] = useState(false)
    const drawerPushedToHistoryRef = useRef(false)
    const menuButtonRef = useRef<HTMLButtonElement | null>(null)
    const closeButtonRef = useRef<HTMLButtonElement | null>(null)
    const drawerRef = useRef<HTMLElement | null>(null)
    const activeDrawerItemRef = useRef<HTMLButtonElement | null>(null)
    const previousDrawerOpenRef = useRef(false)

    // Open drawer and push history state for Back button trapping
    const openDrawer = useCallback(() => {
        setIsDrawerOpen(true)
        try {
            window.history.pushState({ tutorialDrawerOpen: true }, "")
            drawerPushedToHistoryRef.current = true
        } catch {}
    }, [])

    // Close drawer
    const closeDrawer = useCallback(() => {
        setIsDrawerOpen(false)
        if (drawerPushedToHistoryRef.current) {
            drawerPushedToHistoryRef.current = false
            try {
                window.history.back()
            } catch {}
        }
    }, [])

    // Handle browser back button (popstate)
    useEffect(() => {
        const handlePopState = () => {
            if (isDrawerOpen) {
                drawerPushedToHistoryRef.current = false
                setIsDrawerOpen(false)
            }
        }
        window.addEventListener("popstate", handlePopState)
        return () => window.removeEventListener("popstate", handlePopState)
    }, [isDrawerOpen])

    // Close drawer on Escape key
    useEffect(() => {
        if (!isDrawerOpen) return
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault()
                closeDrawer()
            }
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isDrawerOpen, closeDrawer])

    // Focus management: move focus into drawer on open, return to Menu button on close
    useEffect(() => {
        if (isDrawerOpen) {
            const timer = setTimeout(() => {
                closeButtonRef.current?.focus()
            }, 50)
            return () => clearTimeout(timer)
        } else if (previousDrawerOpenRef.current) {
            menuButtonRef.current?.focus()
        }
        previousDrawerOpenRef.current = isDrawerOpen
    }, [isDrawerOpen])

    // Lock body scroll while drawer is open
    useEffect(() => {
        if (isDrawerOpen) {
            const originalOverflow = document.body.style.overflow
            document.body.style.overflow = "hidden"
            return () => {
                document.body.style.overflow = originalOverflow
            }
        }
    }, [isDrawerOpen])

    // Scroll active item into view when drawer opens
    useEffect(() => {
        if (isDrawerOpen) {
            const timer = setTimeout(() => {
                activeDrawerItemRef.current?.scrollIntoView({
                    block: "nearest",
                    behavior: "smooth",
                })
            }, 100)
            return () => clearTimeout(timer)
        }
    }, [isDrawerOpen, activeId])

    // Tab focus trap inside drawer
    const handleDrawerKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Tab" && drawerRef.current) {
            const focusableEls = drawerRef.current.querySelectorAll<HTMLElement>(
                'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
            if (focusableEls.length === 0) return
            const firstEl = focusableEls[0]
            const lastEl = focusableEls[focusableEls.length - 1]

            if (e.shiftKey) {
                if (document.activeElement === firstEl) {
                    e.preventDefault()
                    lastEl.focus()
                }
            } else {
                if (document.activeElement === lastEl) {
                    e.preventDefault()
                    firstEl.focus()
                }
            }
        }
    }

    // Parse metadata (theme, meta, includes, stats)
    const { defaultTheme, meta } = useMemo(() => {
        let parsedTheme: any = {
            colors: {
                bg: "#ffffff",
                card: "#f8fafc",
                ink: "#0f172a",
                muted: "#475569",
                primary: "#3b2fd6",
                green: "#0e9f78",
                yellow: "#ffe066",
                soft: "#eef2ff",
                code: "#1e293b",
                codeink: "#eaf1ff",
            },
            fonts: {
                head: "Inter",
                body: "Inter",
                mono: "JetBrains Mono",
            },
        }
        let hasAuthoredFonts = false

        // Direct theme column on course model
        if (course.theme) {
            try {
                const t = typeof course.theme === "string" ? JSON.parse(course.theme) : course.theme
                if (t.colors) parsedTheme.colors = { ...parsedTheme.colors, ...t.colors }
                if (t.fonts && Object.keys(t.fonts).length > 0) {
                    parsedTheme.fonts = { ...parsedTheme.fonts, ...t.fonts }
                    hasAuthoredFonts = true
                }
            } catch {}
        }

        const totalLessonsCount = chapters.reduce((acc, c) => acc + (c.lessons?.length || 0), 0)

        const diffLabel = course.difficulty
            ? `${course.difficulty.charAt(0)}${course.difficulty.slice(1).toLowerCase()}`
            : "All Levels"

        let parsedMeta: any = {
            brand: course.technology || "AspirantBook",
            subtitle: "Zero to Hero Mastery",
            categoryPill: "Mastery Curriculum",
            categorySubtitle: course.technology
                ? `CURRICULUM · ${course.technology.toUpperCase()}`
                : "CURRICULUM · INTERACTIVE LEARNING",
            title: course.title,
            subject: course.technology || "Interactive Tutorial",
            status: course.isPremium ? "Premium" : "Free",
            rating: undefined,
            learners: undefined,
            intro:
                course.description ||
                "Master core concepts step by step with hands-on runnable code, interactive diagrams, knowledge checks, and verified exercises.",
            includesTitle: "THIS TUTORIAL INCLUDES:",
            includes: [
                "Hands-on interactive code playgrounds and instant execution",
                "Conceptual architectural diagrams and structured visual flows",
                "End-of-chapter quizzes and comprehension assessments",
                "One-click standalone HTML & JSON exporter for website embedding",
            ],
            stats: [
                ["SKILL LEVEL", diffLabel],
                ["TOTAL PHASES", `${chapters.length} Phases`],
                ["CHAPTERS", `${totalLessonsCount} Chapters`],
                ["PREREQUISITES", (course.prerequisites && course.prerequisites.length > 0) ? course.prerequisites.join(", ") : "None"],
            ],
            badge1: course.technology || "Tutorial",
            badge2: diffLabel,
        }

        if (course.metadataJson) {
            try {
                const parsed = JSON.parse(course.metadataJson)
                if (parsed.theme) {
                    parsedTheme = {
                        colors: { ...parsedTheme.colors, ...(parsed.theme.colors || {}) },
                        fonts: { ...parsedTheme.fonts, ...(parsed.theme.fonts || {}) },
                    }
                }
                if (parsed.meta && typeof parsed.meta === "object") {
                    let metaStats = parsed.meta.stats
                    if (metaStats && typeof metaStats === "object" && !Array.isArray(metaStats)) {
                        metaStats = Object.entries(metaStats).map(([k, v]) => [String(k), String(v)])
                    }
                    let metaIncludes = parsed.meta.includes
                    if (metaIncludes && !Array.isArray(metaIncludes)) {
                        metaIncludes = typeof metaIncludes === "string" ? [metaIncludes] : []
                    }
                    parsedMeta = {
                        ...parsedMeta,
                        ...parsed.meta,
                        ...(metaStats ? { stats: metaStats } : {}),
                        ...(metaIncludes ? { includes: metaIncludes } : {}),
                    }
                }
            } catch (e) {
                console.error("Failed to parse metadataJson:", e)
            }
        }

        return { defaultTheme: parsedTheme, meta: parsedMeta }
    }, [course, chapters])

    // Single global theme source of truth (html[data-theme], html.dark, localStorage["ts_theme"])
    const { theme: appTheme, setTheme } = useTheme()
    const [themeMounted, setThemeMounted] = useState(false)
    useEffect(() => {
        setThemeMounted(true)
    }, [])
    const activeTheme: Theme = themeMounted ? appTheme : "light"
    const isDark = activeTheme === "dark"
    const isSepia = activeTheme === "sepia"
    const theme = defaultTheme

    // Flatten all lessons in curriculum order
    const orderedLessons = useMemo(() => {
        const list: Array<{
            chapterId: string
            phaseTitle: string
            lessonId: string
            title: string
            content: any
            isLocked: boolean
            isLockedForGuest?: boolean
            gateTitle?: string | null
            gateSubtitle?: string | null
            effectivePercentage?: number
            totalItemsCount?: number
            previewCount?: number
        }> = []

        chapters.forEach((ch) => {
            ;(ch.lessons || []).forEach((l) => {
                let isLocked = false
                try {
                    const parsed = JSON.parse(l.content)
                    if (parsed?.blocks?.[0]?.content?.includes("scheduled for an upcoming release")) {
                        isLocked = true
                    }
                } catch {}

                const isGuestLocked = Boolean((l as any).isLockedForGuest || (ch as any).isLockedForGuest)
                const effPct = (l as any).effectivePercentage !== undefined
                    ? (l as any).effectivePercentage
                    : ((ch as any).effectivePercentage !== undefined ? (ch as any).effectivePercentage : 20)

                list.push({
                    chapterId: ch.id,
                    phaseTitle: ch.title,
                    lessonId: l.id,
                    title: l.title,
                    content: l.content,
                    isLocked,
                    isLockedForGuest: isGuestLocked,
                    gateTitle: (l as any).gateTitle || (ch as any).gateTitle,
                    gateSubtitle: (l as any).gateSubtitle || (ch as any).gateSubtitle,
                    effectivePercentage: effPct,
                    totalItemsCount: (l as any).totalItemsCount,
                    previewCount: (l as any).previewCount,
                })
            })
        })

        return list
    }, [chapters])

    const { data: session, status: sessionStatus } = useSession()
    const { openMobileAuth } = useMobileAuth()

    useEffect(() => {
        if (sessionStatus !== "authenticated" || typeof window === "undefined") return
        const sp = new URLSearchParams(window.location.search)
        if (sp.get("autoPrint") === "1") {
            sp.delete("autoPrint")
            const clean = `${window.location.pathname}${sp.toString() ? `?${sp.toString()}` : ""}`
            window.history.replaceState({}, "", clean)
            window.print()
        }
    }, [sessionStatus])

    const handleTutorialPrint = useCallback(() => {
        if (sessionStatus !== "authenticated") {
            const currentPath =
                typeof window !== "undefined" ? window.location.pathname + window.location.search : "/tutorials"
            const sep = currentPath.includes("?") ? "&" : "?"
            openMobileAuth({
                actionType: "download",
                callbackUrl: `${currentPath}${sep}autoPrint=1`,
                onSuccess: () => window.print(),
            })
            return
        }
        window.print()
    }, [sessionStatus, openMobileAuth])
    const isAuthenticated = Boolean(session?.user?.id)
    const moduleIframeRef = useRef<HTMLIFrameElement | null>(null)
    const [sections, setSections] = useState<TutorialSectionItem[]>([])
    const [activeSectionId, setActiveSectionId] = useState<string | null>(null)

    // Honest progress state: never auto-completes lesson 0 on first visit.
    const [doneMap, setDoneMap] = useState<Record<string, boolean>>({})
    const [lessonPercentMap, setLessonPercentMap] = useState<Record<string, number>>({})
    const moduleReportedProgressRef = useRef<Record<string, boolean>>({})
    const syncedToServerRef = useRef<Record<string, boolean>>({})
    const initialHashScrolledRef = useRef(false)

    const storageKey = `aspirantbook_done_${course.id}`
    const percentStorageKey = `aspirantbook_progress_${course.id}`

    const persistProgressToServer = useCallback(
        (lessonId: string, percent: number, completed: boolean) => {
            if (!isAuthenticated) return
            fetch(`/api/tutorials/${encodeURIComponent(course.slug)}/progress`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ lessonId, percent, completed }),
            }).catch((err) => {
                console.warn("Failed to sync tutorial progress:", err)
            })
        },
        [isAuthenticated, course.slug]
    )

    // Load localStorage progress and migrate old buggy 1-chapter auto-complete values
    useEffect(() => {
        let localDone: Record<string, boolean> = {}
        let localPct: Record<string, number> = {}
        try {
            const rawPct = localStorage.getItem(percentStorageKey)
            const rawDone = localStorage.getItem(storageKey)
            if (rawPct) {
                localPct = JSON.parse(rawPct) || {}
            }
            if (rawDone) {
                const parsed = JSON.parse(rawDone) || {}
                // Migration: if a 1-chapter course has old auto-completed entry with no scroll/progress record, reset to 0.
                const hasAnyScrollRecord = Object.values(localPct).some((v) => typeof v === "number" && v > 0)
                if (orderedLessons.length === 1 && !rawPct && !hasAnyScrollRecord) {
                    localDone = {}
                    localStorage.setItem(storageKey, JSON.stringify({}))
                } else {
                    localDone = parsed
                }
            }
        } catch {}

        setDoneMap(localDone)
        setLessonPercentMap(localPct)

        // When signed in, fetch server Progress and merge (max of guest and account)
        if (!isAuthenticated) return
        let cancelled = false
        fetch(`/api/tutorials/${encodeURIComponent(course.slug)}/progress`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
                if (cancelled || !data || !Array.isArray(data.completedLessonIds)) return
                const mergedDone: Record<string, boolean> = { ...localDone }
                for (const id of data.completedLessonIds as string[]) {
                    mergedDone[id] = true
                }
                setDoneMap(mergedDone)
                try {
                    localStorage.setItem(storageKey, JSON.stringify(mergedDone))
                } catch {}

                // Push any guest-completed lessons that are not yet completed on the server
                const serverSet = new Set<string>(data.completedLessonIds)
                for (const [id, done] of Object.entries(localDone)) {
                    if (done && !serverSet.has(id) && !syncedToServerRef.current[id]) {
                        syncedToServerRef.current[id] = true
                        persistProgressToServer(id, 100, true)
                    }
                }
            })
            .catch((err) => {
                console.warn("Failed to load server tutorial progress:", err)
            })

        return () => {
            cancelled = true
        }
    }, [storageKey, percentStorageKey, orderedLessons.length, isAuthenticated, course.slug, persistProgressToServer])

    const markLessonDone = useCallback(
        (lessonId: string) => {
            setDoneMap((prev) => {
                if (prev[lessonId]) return prev
                const updated = { ...prev, [lessonId]: true }
                try {
                    localStorage.setItem(storageKey, JSON.stringify(updated))
                } catch {}
                return updated
            })
            setLessonPercentMap((prev) => {
                const updated = { ...prev, [lessonId]: 100 }
                try {
                    localStorage.setItem(percentStorageKey, JSON.stringify(updated))
                } catch {}
                return updated
            })
            persistProgressToServer(lessonId, 100, true)
        },
        [storageKey, percentStorageKey, persistProgressToServer]
    )

    const updateLessonPercent = useCallback(
        (lessonId: string, pct: number) => {
            const clamped = Math.max(0, Math.min(100, Math.round(pct)))
            setLessonPercentMap((prev) => {
                const current = prev[lessonId] || 0
                if (clamped <= current) return prev
                const updated = { ...prev, [lessonId]: clamped }
                try {
                    localStorage.setItem(percentStorageKey, JSON.stringify(updated))
                } catch {}
                return updated
            })
            if (clamped >= 90) {
                markLessonDone(lessonId)
            }
        },
        [percentStorageKey, markLessonDone]
    )

    // Calculate honest tutorial progress: completed lessons + partial progress of active lesson
    const unlockedLessons = orderedLessons.filter((l) => !l.isLocked)
    const completedCount = unlockedLessons.filter((l) => doneMap[l.lessonId]).length
    const activePartial =
        activeId !== "overview" && !doneMap[activeId]
            ? Math.min(99, lessonPercentMap[activeId] || 0) / 100
            : 0
    const totalCount = Math.max(unlockedLessons.length, 1)
    const progressPercent = Math.min(100, ((completedCount + activePartial) / totalCount) * 100)

    // Filter chapters based on search query
    const filteredChapters = useMemo(() => {
        if (!searchQuery.trim()) return chapters
        const q = searchQuery.toLowerCase().trim()
        return chapters
            .map((ch) => {
                const matchCh = ch.title.toLowerCase().includes(q)
                const matchingLessons = (ch.lessons || []).filter((l) =>
                    l.title.toLowerCase().includes(q)
                )
                if (matchCh) return ch
                if (matchingLessons.length > 0) {
                    return { ...ch, lessons: matchingLessons }
                }
                return null
            })
            .filter(Boolean) as Chapter[]
    }, [chapters, searchQuery])

    // Currently selected lesson
    const currentLessonIndex = orderedLessons.findIndex((l) => l.lessonId === activeId)
    const currentLesson = currentLessonIndex >= 0 ? orderedLessons[currentLessonIndex] : null
    const isImportedHtmlLesson = useMemo(
        () => Boolean(currentLesson?.content && isFullDocumentHtml(String(currentLesson.content))),
        [currentLesson?.content]
    )
    // Track reading progress via window scroll relative to the HTML module iframe (rAF throttled)
    useEffect(() => {
        if (activeId === "overview" || !isImportedHtmlLesson) return
        let rafId: number | null = null

        const measure = () => {
            rafId = null
            if (moduleReportedProgressRef.current[activeId]) return
            const iframe = moduleIframeRef.current
            if (!iframe) return
            const rect = iframe.getBoundingClientRect()
            const height = rect.height
            if (height <= 0) return
            const scrolledInto = window.innerHeight - rect.top
            if (scrolledInto <= 0) return
            const ratio = Math.max(0, Math.min(1, scrolledInto / height))
            updateLessonPercent(activeId, ratio * 100)
        }

        const onScroll = () => {
            if (rafId !== null) return
            rafId = requestAnimationFrame(measure)
        }

        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll, { passive: true })
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onScroll)
            if (rafId !== null) cancelAnimationFrame(rafId)
        }
    }, [activeId, isImportedHtmlLesson, updateLessonPercent])

    // Also clear module sections when switching lessons
    useEffect(() => {
        setSections([])
        setActiveSectionId(null)
    }, [activeId])

    const handleModuleProgress = useCallback(
        (value: number) => {
            if (activeId === "overview") return
            moduleReportedProgressRef.current[activeId] = true
            updateLessonPercent(activeId, value * 100)
        },
        [activeId, updateLessonPercent]
    )

    // Fallback sections extracted server-side from h2/h3 headings when the module sends none.
    const effectiveSections = useMemo<TutorialSectionItem[]>(() => {
        if (sections.length > 0) return sections
        if (!isImportedHtmlLesson || extractedHeadings.length === 0) return []
        const seen = new Set<string>()
        return extractedHeadings
            .filter((h) => h.level === 2 || extractedHeadings.filter((x) => x.level === 2).length < 2)
            .map((h) => {
                const rawId = h.id || h.text
                const id = sanitizeSectionId(rawId)
                return { id, label: h.text.slice(0, 80), level: h.level, top: -1 }
            })
            .filter((s) => {
                if (!s.id || !s.label || seen.has(s.id)) return false
                seen.add(s.id)
                return true
            })
            .slice(0, 30)
    }, [sections, isImportedHtmlLesson, extractedHeadings])

    const scrollToSection = useCallback((item: TutorialSectionItem) => {
        const iframe = moduleIframeRef.current
        setActiveSectionId(item.id)
        try {
            window.history.replaceState(null, "", `#${encodeURIComponent(item.id)}`)
        } catch {}
        if (!iframe) return
        if (item.top >= 0) {
            const rect = iframe.getBoundingClientRect()
            const iframeTop = rect.top + window.scrollY
            const stickyHeader = document.querySelector<HTMLElement>("[data-testid='tutorial-reader-header']")
            const headerHeight = stickyHeader
                ? Math.ceil(stickyHeader.getBoundingClientRect().bottom) + 16
                : 132
            window.scrollTo({
                top: Math.max(0, iframeTop + item.top - headerHeight),
                behavior: "smooth",
            })
        }
        try {
            iframe.contentWindow?.postMessage(
                { type: "scroll-to-section", id: item.id, label: item.label, reply: item.top < 0 },
                "*"
            )
        } catch {}
    }, [])

    // Scroll spy + one-time initial #hash deep linking when sections exist
    useEffect(() => {
        if (effectiveSections.length === 0) return

        if (!initialHashScrolledRef.current) {
            const hash = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : ""
            if (hash) {
                const match = effectiveSections.find((s) => s.id === sanitizeSectionId(decodeURIComponent(hash)))
                if (match) {
                    initialHashScrolledRef.current = true
                    setTimeout(() => scrollToSection(match), 150)
                }
            } else {
                initialHashScrolledRef.current = true
            }
        }

        if (sections.length === 0) return
        let rafId: number | null = null
        const updateActive = () => {
            rafId = null
            const iframe = moduleIframeRef.current
            if (!iframe) return
            const rect = iframe.getBoundingClientRect()
            const offsetInIframe = 160 - rect.top
            let current = sections[0]?.id || null
            for (const sec of sections) {
                if (sec.top <= offsetInIframe) {
                    current = sec.id
                } else {
                    break
                }
            }
            setActiveSectionId(current)
        }
        const onScroll = () => {
            if (rafId !== null) return
            rafId = requestAnimationFrame(updateActive)
        }
        window.addEventListener("scroll", onScroll, { passive: true })
        return () => {
            window.removeEventListener("scroll", onScroll)
            if (rafId !== null) cancelAnimationFrame(rafId)
        }
    }, [sections, effectiveSections, scrollToSection])

    const nextLesson =
        currentLessonIndex >= 0 && currentLessonIndex + 1 < orderedLessons.length
            ? orderedLessons[currentLessonIndex + 1]
            : null
    const prevLesson =
        currentLessonIndex > 0 ? orderedLessons[currentLessonIndex - 1] : null

    const handleSelectLesson = (lessonId: string, isLocked: boolean) => {
        if (isLocked) return
        setActiveId(lessonId)
        window.scrollTo({ top: 0, behavior: "smooth" })
    }

    const handleStartTutorial = () => {
        if (orderedLessons.length > 0) {
            setActiveId(orderedLessons[0].lessonId)
            window.scrollTo({ top: 0, behavior: "smooth" })
        }
    }

    const handleGoNext = () => {
        if (nextLesson && !nextLesson.isLocked) {
            setActiveId(nextLesson.lessonId)
            window.scrollTo({ top: 0, behavior: "smooth" })
        }
    }

    const colors = theme.colors || {}
    const cBg = colors.bg || "#e4efff"
    const cCard = colors.card || "#f5f9ff"
    const cInk = colors.ink || "#1f2a6b"
    const cPrimary = colors.primary || "#3b2fd6"
    const cGreen = colors.green || "#0e9f78"
    const cYellow = colors.yellow || "#ffe066"
    const cSoft = colors.soft || "#d3e3ff"
    const cCode = colors.code || "#26338a"

    const themeFonts = theme.fonts || {}
    const fontHead = themeFonts.head || "Inter"
    const fontBody = themeFonts.body || "Inter"
    const fontMono = themeFonts.mono || "JetBrains Mono"
    const shouldLoadCustomFonts = Boolean(
        (course.theme && (typeof course.theme === "string" ? course.theme.includes("fonts") : course.theme?.fonts))
    )

    // Dynamically load Google fonts only when authored in course.theme.fonts
    useEffect(() => {
        if (!shouldLoadCustomFonts) return
        const rawFonts = [fontHead, fontBody, fontMono]
        const validFonts = rawFonts
            .filter((f): f is string => Boolean(f && typeof f === "string" && /^[\w\s-]+$/.test(f)))
            .map((f) => f.trim())
            .filter(
                (f) =>
                    !["system-ui", "sans-serif", "serif", "monospace", "ui-monospace", "inherit", "initial", "inter"].includes(
                        f.toLowerCase()
                    )
            )

        if (validFonts.length === 0) return
        const uniqueFonts = Array.from(new Set(validFonts))
        const familiesParam = uniqueFonts.map((f) => `family=${encodeURIComponent(f)}:wght@400;500;600;700;800;900`).join("&")
        const href = `https://fonts.googleapis.com/css2?${familiesParam}&display=swap`

        const linkId = "aspirantbook-google-fonts"
        let linkEl = document.getElementById(linkId) as HTMLLinkElement | null
        if (!linkEl) {
            linkEl = document.createElement("link")
            linkEl.id = linkId
            linkEl.rel = "stylesheet"
            document.head.appendChild(linkEl)
        }
        linkEl.href = href
    }, [shouldLoadCustomFonts, fontHead, fontBody, fontMono])

    return (
        <div
            style={
                {
                    ...(isDark || isSepia
                        ? {}
                        : {
                              "--tutorial-bg": cBg,
                              "--tutorial-card": cCard,
                              "--tutorial-ink": cInk,
                              "--tutorial-soft": cSoft,
                              "--rz-bg": cBg,
                              "--rz-card": cCard,
                              "--rz-ink": cInk,
                              "--rz-soft": cSoft,
                              "--bg": cBg,
                              "--card": cCard,
                              "--ink": cInk,
                              "--soft": cSoft,
                          }),
                    "--tutorial-primary": cPrimary,
                    "--tutorial-green": cGreen,
                    "--tutorial-yellow": cYellow,
                    "--tutorial-code": cCode,
                    "--rz-primary": cPrimary,
                    "--rz-green": cGreen,
                    "--rz-yellow": cYellow,
                    "--rz-code": cCode,
                    "--primary": cPrimary,
                    "--green": cGreen,
                    "--yellow": cYellow,
                    backgroundColor: "var(--tutorial-bg, hsl(var(--background)))",
                    color: "var(--tutorial-ink, hsl(var(--foreground)))",
                    minHeight: "100dvh",
                } as React.CSSProperties
            }
            className="aspirantbook-container selection:bg-[color:var(--tutorial-soft,#d3e3ff)]"
        >
            {/* Calm Scoped Tutorial CSS driven by --tutorial-bw and --tutorial-shadow */}
            <style dangerouslySetInnerHTML={{ __html: `
                .aspirantbook-container * { box-sizing: border-box; }
                .aspirantbook-head { font-family: ${shouldLoadCustomFonts ? `'${fontHead}', ` : ""}Inter, system-ui, sans-serif; }
                .aspirantbook-mono { font-family: ${shouldLoadCustomFonts ? `'${fontMono}', ` : ""}'JetBrains Mono', ui-monospace, monospace; }

                .asp-pill {
                    display: inline-block;
                    background: var(--tutorial-soft, hsl(var(--muted)));
                    color: var(--tutorial-ink, hsl(var(--foreground)));
                    border: var(--tutorial-bw, 1px) solid hsl(var(--border));
                    border-radius: 99px;
                    padding: 2px 12px;
                    font-size: 12px;
                    font-weight: 600;
                }

                .asp-nv {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    width: 100%;
                    text-align: left;
                    border: 1px solid transparent;
                    background: transparent;
                    border-radius: 8px;
                    padding: 8px 10px;
                    min-height: 40px;
                    margin: 2px 0;
                    font-size: 13px;
                    font-weight: 500;
                    color: var(--tutorial-ink, hsl(var(--foreground)));
                    cursor: pointer;
                    transition: background-color 0.15s ease, border-color 0.15s ease;
                }
                .asp-nv:hover:not(.disabled) {
                    background: var(--tutorial-soft, hsl(var(--muted)));
                }
                .asp-nv.active {
                    background: var(--tutorial-soft, hsl(var(--muted)));
                    border-color: var(--tutorial-primary, #3b2fd6);
                    font-weight: 600;
                    color: var(--tutorial-ink, hsl(var(--foreground)));
                }
                .asp-nv.disabled {
                    opacity: 0.55;
                    cursor: not-allowed;
                }

                @media (prefers-reduced-motion: reduce) {
                    .aspirantbook-drawer, .aspirantbook-backdrop {
                        transition: none !important;
                        animation: none !important;
                    }
                }

                .asp-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    background: var(--tutorial-primary, #3b2fd6);
                    color: #fff;
                    border: var(--tutorial-bw, 1px) solid transparent;
                    border-radius: 10px;
                    padding: 10px 18px;
                    min-height: 40px;
                    font-weight: 600;
                    font-size: 14px;
                    box-shadow: var(--tutorial-shadow, 0 1px 2px 0 rgb(15 23 42 / 0.06));
                    cursor: pointer;
                    transition: opacity 0.15s ease, background-color 0.15s ease;
                }
                .asp-btn:hover {
                    opacity: 0.92;
                }
                .asp-btn:active {
                    opacity: 0.85;
                }
                .asp-btn-yellow {
                    background: var(--tutorial-yellow, #ffe066);
                    color: #0f172a;
                    border: var(--tutorial-bw, 1px) solid hsl(var(--border));
                    box-shadow: var(--tutorial-shadow, 0 1px 2px 0 rgb(15 23 42 / 0.06));
                }
                .asp-btn.complete-btn {
                    background: hsl(var(--card));
                    color: hsl(var(--foreground));
                    border: var(--tutorial-bw, 1px) solid hsl(var(--border));
                }
                .asp-btn.complete-btn.is-done {
                    background: var(--tutorial-soft, hsl(var(--muted)));
                    color: var(--tutorial-green, #0e9f78);
                    border-color: var(--tutorial-green, #0e9f78);
                }
            ` }} />

            <PrintBrandOverlay title={meta.title || course.title} />

            {/* UNIFIED GLASSMORPHIC READER HEADER (56px) */}
            <header
                data-testid="tutorial-reader-header"
                className="tutorial-print-hide sticky top-[56px] lg:top-[60px] z-30 flex items-center justify-between px-2.5 sm:px-4 h-[56px] gap-2 bg-card/85 backdrop-blur-md border-b border-border"
            >
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                    {/* Mobile Drawer toggle */}
                    {(chapters.length > 0 || effectiveSections.length > 0) && (
                        <button
                            ref={menuButtonRef}
                            type="button"
                            onClick={openDrawer}
                            aria-label="Open contents"
                            aria-expanded={isDrawerOpen}
                            className="lg:hidden inline-flex items-center justify-center w-9 h-9 min-h-[36px] min-w-[36px] rounded-lg border border-border bg-card/80 text-foreground hover:bg-muted cursor-pointer shrink-0"
                        >
                            <Menu className="w-4 h-4" />
                        </button>
                    )}

                    {/* Desktop Sidebar Collapse/Expand toggle */}
                    {(chapters.length > 0 || effectiveSections.length > 0) && (
                        <button
                            type="button"
                            onClick={() => {
                                if (focusMode) {
                                    setFocusMode(false)
                                    setIsSidebarCollapsed(false)
                                } else {
                                    toggleSidebarCollapsed()
                                }
                            }}
                            aria-label={isSidebarCollapsed || focusMode ? "Expand contents sidebar" : "Collapse contents sidebar"}
                            title={isSidebarCollapsed || focusMode ? "Expand contents sidebar" : "Collapse contents sidebar"}
                            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-card/80 text-foreground hover:bg-muted cursor-pointer shrink-0"
                        >
                            {isSidebarCollapsed || focusMode ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
                        </button>
                    )}

                    {/* Back link to Tutorials catalog */}
                    <Link
                        href="/tutorials"
                        aria-label="Back to Tutorials"
                        className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground shrink-0 px-2 py-2 min-h-10 min-w-10 justify-center rounded-md hover:bg-muted transition-colors"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        <span className="hidden sm:inline">Tutorials</span>
                    </Link>

                    <span className="text-border hidden sm:inline">/</span>

                    {/* Title breadcrumb */}
                    <span className="text-xs sm:text-sm font-semibold text-foreground leading-tight line-clamp-1 min-w-0">
                        {meta.title || course.title}
                    </span>
                </div>

                {/* Right controls: Progress Pill + Focus Mode + 3-way Theme Switcher + PDF + (Studio) */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Compact progress pill */}
                    <div
                        data-testid="tutorial-progress"
                        className="hidden sm:flex items-center gap-2 px-2.5 h-8 rounded-full border border-border bg-background/60"
                    >
                        <span className="text-[11px] font-semibold tabular-nums text-foreground">
                            {Math.round(progressPercent)}%
                        </span>
                        <div className="w-14 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                                style={{
                                    width: `${progressPercent}%`,
                                    backgroundColor: cGreen,
                                    transition: "width 0.3s ease-out",
                                }}
                                className="h-full rounded-full"
                            />
                        </div>
                    </div>

                    {/* Focus Mode toggle (collapses sidebar without remounting iframe) */}
                    <button
                        type="button"
                        onClick={() => setFocusMode((prev) => !prev)}
                        data-testid="tutorial-focus-toggle"
                        aria-pressed={focusMode}
                        aria-label={focusMode ? "Exit focus mode" : "Enter focus mode"}
                        title={focusMode ? "Exit focus mode" : "Focus mode"}
                        className={`hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors cursor-pointer ${
                            focusMode
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-card/80 text-foreground hover:bg-muted"
                        }`}
                    >
                        {focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                    </button>

                    {/* 3-way Theme Switcher: Light / Sepia / Dark */}
                    <div
                        role="group"
                        aria-label="Reading theme"
                        data-testid="tutorial-theme-toggle"
                        className="inline-flex items-center p-0.5 rounded-lg border border-border bg-muted/60"
                    >
                        {(
                            [
                                { id: "light" as Theme, label: "Light theme", Icon: Sun },
                                { id: "sepia" as Theme, label: "Sepia theme", Icon: BookOpen },
                                { id: "dark" as Theme, label: "Dark theme", Icon: Moon },
                            ] as const
                        ).map(({ id, label, Icon }) => {
                            const selected = activeTheme === id
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setTheme(id)}
                                    aria-label={label}
                                    aria-pressed={selected}
                                    title={label}
                                    data-testid={`tutorial-theme-${id}`}
                                    className={`inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-md transition-colors cursor-pointer ${
                                        selected
                                            ? "bg-card text-foreground shadow-xs border border-border/60"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                </button>
                            )
                        })}
                    </div>

                    {/* Print / Save as PDF */}
                    <button
                        type="button"
                        onClick={handleTutorialPrint}
                        aria-label="Print this as PDF"
                        title="Print this as PDF"
                        data-testid="tutorial-print-button"
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-9 min-h-[32px] sm:min-h-[36px] rounded-lg border border-border bg-card/80 text-foreground hover:bg-muted transition-colors cursor-pointer text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0"
                    >
                        <Printer className="w-3.5 h-3.5 shrink-0" />
                        <span>Print this as PDF</span>
                    </button>

                    {/* Teacher Studio toggle (editors only, desktop) */}
                    {isEditor && onSwitchToStudio && (
                        <button
                            type="button"
                            onClick={onSwitchToStudio}
                            className="hidden lg:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                            title="Switch back to Teacher Studio editor"
                        >
                            <Settings className="w-3.5 h-3.5" />
                            <span>Studio</span>
                        </button>
                    )}
                </div>
            </header>

            {/* Mobile / Tablet Drawer Backdrop */}
            {isDrawerOpen && (
                <div
                    data-testid="tutorial-drawer-backdrop"
                    className="aspirantbook-backdrop fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity lg:hidden"
                    onClick={closeDrawer}
                    aria-hidden="true"
                />
            )}

            {/* Mobile / Tablet Off-canvas Drawer */}
            <aside
                ref={drawerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Course Navigation"
                onKeyDown={handleDrawerKeyDown}
                tabIndex={-1}
                className={`aspirantbook-drawer fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[340px] h-dvh flex flex-col bg-card border-r border-border shadow-2xl transition-transform duration-200 ease-in-out lg:hidden motion-reduce:transition-none motion-reduce:transform-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] ${
                    isDrawerOpen ? "translate-x-0 visible" : "-translate-x-full pointer-events-none invisible"
                }`}
                aria-hidden={!isDrawerOpen}
            >
                {/* Drawer Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
                    <span className="aspirantbook-head font-bold text-sm tracking-tight text-foreground">
                        Contents
                    </span>
                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={closeDrawer}
                        aria-label="Close navigation"
                        className="w-10 h-10 min-h-[40px] min-w-[40px] rounded-lg border border-border bg-card text-foreground flex items-center justify-center hover:bg-muted transition-colors cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Scrollable Drawer Body */}
                <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 min-h-0">
                    <ChapterIndexContent
                        courseSlug={course.slug}
                        courseTitle={meta.title || course.title}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        activeId={activeId}
                        filteredChapters={filteredChapters}
                        totalLessonsInCourse={totalLessonsInCourse}
                        doneMap={doneMap}
                        sections={effectiveSections}
                        activeSectionId={activeSectionId}
                        onSelectSection={(sec) => {
                            scrollToSection(sec)
                            closeDrawer()
                        }}
                        onSelectOverview={() => {
                            setActiveId("overview")
                            closeDrawer()
                            window.scrollTo({ top: 0, behavior: "smooth" })
                        }}
                        onSelectLesson={(lessonId, isLocked) => {
                            handleSelectLesson(lessonId, isLocked)
                            closeDrawer()
                        }}
                        activeItemRef={activeDrawerItemRef}
                        cCard={cCard}
                        cInk={cInk}
                        cGreen={cGreen}
                        cSoft={cSoft}
                        cPrimary={cPrimary}
                        prefixId="drawer-nav"
                    />
                </div>
            </aside>

            {/* MAIN WORKSPACE: collapsible 280px sidebar (always available when chapters OR HTML sections exist; iframe never remounts) */}
            <div
                className={
                    !(chapters.length > 0 || effectiveSections.length > 0) || isSidebarCollapsed || focusMode
                        ? "grid grid-cols-1 min-h-[calc(100dvh-112px)] min-w-0"
                        : "grid grid-cols-1 lg:grid-cols-[280px_1fr] min-h-[calc(100dvh-112px)] min-w-0"
                }
            >
                {/* LEFT SIDEBAR (desktop, collapsible / Focus Mode aware) */}
                {(chapters.length > 0 || effectiveSections.length > 0) && !isSidebarCollapsed && !focusMode && (
                    <aside
                        data-testid="tutorial-outline-sidebar"
                        className="tutorial-print-hide hidden lg:flex lg:flex-col p-3.5 bg-card border-r border-border lg:sticky lg:top-[116px] lg:h-[calc(100dvh-116px)] overflow-hidden"
                    >
                        <ChapterIndexContent
                            courseSlug={course.slug}
                            courseTitle={meta.title || course.title}
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                            searchInputRef={searchInputRef}
                            activeId={activeId}
                            filteredChapters={filteredChapters}
                            totalLessonsInCourse={totalLessonsInCourse}
                            doneMap={doneMap}
                            sections={effectiveSections}
                            activeSectionId={activeSectionId}
                            onSelectSection={(sec) => {
                                scrollToSection(sec)
                            }}
                            onSelectOverview={() => {
                                setActiveId("overview")
                                window.scrollTo({ top: 0, behavior: "smooth" })
                            }}
                            onSelectLesson={(lessonId, isLocked) => {
                                handleSelectLesson(lessonId, isLocked)
                            }}
                            cCard={cCard}
                            cInk={cInk}
                            cGreen={cGreen}
                            cSoft={cSoft}
                            cPrimary={cPrimary}
                            prefixId="desktop-nav"
                        />
                    </aside>
                )}

                {/* RIGHT MAIN CONTENT CANVAS (edge-to-edge on mobile to match SolvedPaperClient) */}
                <main
                    className={
                        isImportedHtmlLesson
                            ? "p-0 w-full max-w-full min-w-0 mx-auto"
                            : "px-0 py-2 sm:p-6 lg:p-10 w-full max-w-full min-w-0 mx-auto"
                    }
                >
                    {/* VIEW 1: COURSE OVERVIEW HERO & ROADMAP (Exact Image 1 layout) */}
                    {activeId === "overview" && (
                        <div className="space-y-8 animate-in fade-in-50 duration-200">
                            {/* Badges on Top */}
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="asp-pill">{meta.categoryPill || "Mastery Curriculum"}</span>
                                <span
                                    style={{ color: cGreen }}
                                    className="aspirantbook-head font-extrabold text-xs sm:text-sm tracking-wide uppercase"
                                >
                                    {meta.categorySubtitle || (course.technology ? `CURRICULUM · ${course.technology.toUpperCase()}` : "CURRICULUM · INTERACTIVE LEARNING")}
                                </span>
                            </div>

                            {/* Hero Card */}
                            <div
                                style={{
                                    borderWidth: "var(--tutorial-bw, 1px)",
                                    boxShadow: "var(--tutorial-shadow, 0 1px 2px 0 rgb(15 23 42 / 0.06))",
                                }}
                                className="rounded-xl border border-border bg-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-6 sm:gap-8 items-start"
                            >
                                <div className="space-y-4">
                                    <h1
                                        className="aspirantbook-head text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-foreground"
                                    >
                                        {meta.title || course.title}
                                    </h1>
                                    <p
                                        className="text-base sm:text-lg leading-relaxed text-gray-800 dark:text-gray-200"
                                        dangerouslySetInnerHTML={{
                                            __html: inlineFmt(meta.intro || course.description || ""),
                                        }}
                                    />
                                    <p
                                        className="aspirantbook-head text-sm font-bold flex flex-wrap items-center gap-3 pt-1 text-foreground"
                                    >
                                        {meta.rating ? (
                                            <>
                                                <span className="text-[#eab308]">★ {meta.rating} Rating</span>
                                                <span>·</span>
                                            </>
                                        ) : (
                                            <>
                                                <span className="text-emerald-700 dark:text-emerald-400 font-bold">Interactive Tutorial</span>
                                                <span>·</span>
                                            </>
                                        )}
                                        <span style={{ color: cPrimary }}>
                                            {orderedLessons.length} Interactive Chapters
                                        </span>
                                    </p>

                                    <div className="flex flex-wrap items-center gap-3 pt-3">
                                        <button
                                            type="button"
                                            onClick={handleStartTutorial}
                                            className="asp-btn"
                                        >
                                            <span>▶ Start Reading Tutorial</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Includes Checklist Card */}
                                <div
                                    style={{
                                        borderWidth: "var(--tutorial-bw, 1px)",
                                        boxShadow: "var(--tutorial-shadow, 0 1px 2px 0 rgb(15 23 42 / 0.06))",
                                    }}
                                    className="rounded-xl border border-border bg-muted/40 p-5 sm:p-6 space-y-3.5"
                                >
                                    <b
                                        style={{ color: cPrimary }}
                                        className="aspirantbook-head block text-sm sm:text-base font-extrabold uppercase tracking-wide"
                                    >
                                        {meta.includesTitle || "THIS MASTERCLASS INCLUDES:"}
                                    </b>
                                    <ul className="space-y-2.5 text-xs sm:text-sm font-medium text-foreground/85">
                                        {(meta.includes || []).map((inc: string, idx: number) => (
                                            <li key={idx} className="flex items-start gap-2.5">
                                                <span style={{ color: cGreen }} className="font-extrabold flex-shrink-0 mt-0.5">✦</span>
                                                <span className="leading-snug">{inc}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* 4 Stats Cards Grid (Image 1) */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                                {(meta.stats || []).map((s: [string, string], idx: number) => (
                                    <div
                                        key={idx}
                                        style={{
                                            borderWidth: "var(--tutorial-bw, 1px)",
                                            boxShadow: "var(--tutorial-shadow, 0 1px 2px 0 rgb(15 23 42 / 0.06))",
                                        }}
                                        className="rounded-xl border border-border bg-card p-4"
                                    >
                                        <small
                                            className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                                        >
                                            {s[0]}
                                        </small>
                                        <b
                                            className="aspirantbook-head block text-base sm:text-lg lg:text-xl font-extrabold mt-1 text-foreground"
                                        >
                                            {s[1]}
                                        </b>
                                    </div>
                                ))}
                            </div>

                            {/* Personal Learning Progress Card */}
                            <div
                                className="rounded-xl border border-border bg-muted/40 p-4 sm:p-5 space-y-2.5"
                            >
                                <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-foreground">
                                    <span>Your Personal Learning Progress</span>
                                    <span>
                                        {completedCount} of {totalCount} chapters completed ({Math.round(progressPercent)}%)
                                    </span>
                                </div>
                                <div className="h-2.5 rounded-full bg-muted overflow-hidden flex items-center">
                                    <div
                                        style={{
                                            width: `${progressPercent}%`,
                                            backgroundColor: cGreen,
                                            borderRadius: "8px",
                                            height: "100%",
                                            transition: "width 0.4s ease-out",
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Your Roadmap Grid */}
                            <div className="space-y-4 pt-2">
                                <h3
                                    style={{
                                        backgroundColor: cSoft,
                                        borderLeft: `8px solid ${cGreen}`,
                                        color: cInk,
                                    }}
                                    className="aspirantbook-head font-bold text-xl sm:text-2xl p-3 sm:p-4 rounded-r-xl"
                                >
                                    Your roadmap
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {chapters.map((ch, idx) => {
                                        const emojis = ["🧠", "🔎", "🤖", "🛡️", "🚀", "🏆"]
                                        return (
                                            <div
                                                key={ch.id || idx}
                                                style={{
                                                    borderWidth: "var(--tutorial-bw, 1px)",
                                                    boxShadow: "var(--tutorial-shadow, 0 1px 2px 0 rgb(15 23 42 / 0.06))",
                                                }}
                                                className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-2.5"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl sm:text-3xl block">{emojis[idx % emojis.length]}</span>
                                                    <div>
                                                        <b
                                                            className="aspirantbook-head block text-base font-bold text-foreground"
                                                        >
                                                            {ch.title}
                                                        </b>
                                                        <small className="block text-xs text-gray-600 dark:text-gray-400 font-semibold">
                                                            {(ch.lessons || []).length} topics
                                                        </small>
                                                    </div>
                                                </div>
                                                {ch.lessons && ch.lessons.length > 0 && (
                                                    <ul className="space-y-1.5 pt-2 border-t border-gray-200/70 dark:border-gray-800/70">
                                                        {ch.lessons.map((l) => (
                                                            <li key={l.id}>
                                                                <Link
                                                                    href={`/tutorials/${course.slug}/${deriveLessonSlug(l)}`}
                                                                    onClick={() => {
                                                                        setActiveId(l.id)
                                                                        window.scrollTo({ top: 0, behavior: "smooth" })
                                                                    }}
                                                                    className="text-xs font-semibold hover:underline block truncate text-primary hover:text-primary/80"
                                                                >
                                                                    • {l.title}
                                                                </Link>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* VIEW 2: CHAPTER / LESSON CONTENT (Exact layout from Image 1) */}
                    {activeId !== "overview" && currentLesson && (
                        <div className="space-y-6 animate-in fade-in-50 duration-200">
                            {isImportedHtmlLesson ? (
                                /* Full HTML imports render their own title/navigation inside the sandbox. Keep one visually hidden h1 for SEO. */
                                <h1 className="sr-only">
                                    {currentLesson.title ? currentLesson.title.replace(/^\d+\.\s*/, "") : course.title}
                                </h1>
                            ) : (
                                <>
                                    {/* Phase Tag Pill */}
                                    <div>
                                        <span className="asp-pill">{currentLesson.phaseTitle}</span>
                                    </div>

                                    {/* Chapter Headline */}
                                    <h2
                                        style={{ color: cInk }}
                                        className="aspirantbook-head text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight"
                                    >
                                        {currentLesson.title ? currentLesson.title.replace(/^\d+\.\s*/, "") : "Lesson"}
                                    </h2>
                                </>
                            )}

                            {/* Render lesson content using RoseraRenderer with exact theme colors */}
                            <div
                                className={isImportedHtmlLesson ? "text-base" : "pt-2 text-base"}
                                style={{ color: cInk }}
                            >
                                {currentLesson.isLockedForGuest && currentLesson.effectivePercentage === 0 ? (
                                    /* 0% Locked Chapter: Never show placeholder text or body, show AuthwallGate immediately */
                                    <AuthwallGate
                                        title={currentLesson.gateTitle}
                                        subtitle={currentLesson.gateSubtitle}
                                        moduleName="Tutorial"
                                        effectivePercentage={0}
                                        totalItemsCount={currentLesson.totalItemsCount}
                                        previewCount={0}
                                    />
                                ) : (
                                    <>
                                        {currentLesson.content && String(currentLesson.content).trim() ? (
                                            currentLesson.isLockedForGuest && isImportedHtmlLesson ? (
                                                /* Host-level visual gate: keeps the standalone HTML document + <script> 100% intact and executable */
                                                <div className="relative max-h-[560px] overflow-hidden">
                                                    <RoseraRenderer
                                                        content={currentLesson.content}
                                                        theme={isDark ? undefined : theme}
                                                        courseTitle={course.title}
                                                        bleedOnMobile={isImportedHtmlLesson}
                                                        resolvedTheme={appTheme}
                                                        safeTop={48}
                                                        safeBottom={77}
                                                        onSections={setSections}
                                                        onProgress={handleModuleProgress}
                                                        iframeRefExternal={moduleIframeRef}
                                                    />
                                                    <div
                                                        aria-hidden="true"
                                                        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--tutorial-bg,hsl(var(--background)))] to-transparent"
                                                    />
                                                </div>
                                            ) : (
                                                <RoseraRenderer
                                                    content={currentLesson.content}
                                                    theme={isDark ? undefined : theme}
                                                    courseTitle={course.title}
                                                    bleedOnMobile={isImportedHtmlLesson}
                                                    resolvedTheme={appTheme}
                                                    safeTop={48}
                                                    safeBottom={77}
                                                    onSections={setSections}
                                                    onProgress={handleModuleProgress}
                                                    iframeRefExternal={moduleIframeRef}
                                                />
                                            )
                                        ) : (
                                            <div className="p-8 my-4 text-center rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50">
                                                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                                    Lesson content is being finalized.
                                                </p>
                                            </div>
                                        )}

                                        {currentLesson.isLockedForGuest && (
                                            <AuthwallGate
                                                title={currentLesson.gateTitle}
                                                subtitle={currentLesson.gateSubtitle}
                                                moduleName="Tutorial"
                                                effectivePercentage={currentLesson.effectivePercentage}
                                                totalItemsCount={currentLesson.totalItemsCount}
                                                previewCount={currentLesson.previewCount}
                                            />
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Bottom Actions Row: Mark Complete + Prev/Next */}
                            <div
                                className="tutorial-print-hide flex flex-wrap items-center justify-between gap-3 px-4 sm:px-0 pt-6 mt-8 border-t border-border"
                            >
                                <button
                                    type="button"
                                    onClick={() => markLessonDone(currentLesson.lessonId)}
                                    className={`asp-btn complete-btn ${
                                        doneMap[currentLesson.lessonId] ? "is-done" : ""
                                    }`}
                                >
                                    <span>
                                        {doneMap[currentLesson.lessonId]
                                            ? "✔ Completed"
                                            : "Mark complete"}
                                    </span>
                                </button>

                                <div className="flex flex-wrap items-center gap-2.5">
                                    {prevLesson && (
                                        <Link
                                            href={`/tutorials/${course.slug}/${deriveLessonSlug({ id: prevLesson.lessonId, title: prevLesson.title })}`}
                                            onClick={() => {
                                                setActiveId(prevLesson.lessonId)
                                                window.scrollTo({ top: 0, behavior: "smooth" })
                                            }}
                                            className="asp-btn bg-card text-foreground border border-border hover:bg-muted"
                                        >
                                            <span>Previous</span>
                                        </Link>
                                    )}

                                    {nextLesson && !nextLesson.isLocked && (
                                        <Link
                                            href={`/tutorials/${course.slug}/${deriveLessonSlug({ id: nextLesson.lessonId, title: nextLesson.title })}`}
                                            onClick={handleGoNext}
                                            className="asp-btn"
                                        >
                                            <span>Next chapter</span>
                                        </Link>
                                    )}
                                </div>
                            </div>

                            {/* Share Tutorial Bar */}
                            <section className="tutorial-print-hide mx-4 sm:mx-0 mt-8 p-4 sm:p-5 rounded-xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <p className="text-xs sm:text-sm font-semibold text-foreground">
                                    Share this guide with your peers &amp; study groups
                                </p>
                                <ShareBar
                                    title={`${course.title}: Complete 2026–2027 Guide + Architecture | AspirantBook`}
                                    label="Share"
                                />
                            </section>

                            {/* Visible "What's inside" topics extracted server-side for readers & SEO */}
                            {extractedHeadings.length > 0 && (
                                <section className="tutorial-print-hide mx-4 sm:mx-0 mt-8 p-4 sm:p-5 rounded-xl border border-border bg-card">
                                    <h2 className="text-sm font-semibold text-foreground mb-3">
                                        What&apos;s inside
                                    </h2>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:text-sm text-muted-foreground">
                                        {extractedHeadings.map((h, i) => (
                                            <li key={`${h.text}-${i}`} className={h.level === 3 ? "pl-3" : "font-medium text-foreground"}>
                                                {h.text}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {/* More tutorials row */}
                            {relatedTutorials.length > 0 && (
                                <section className="tutorial-print-hide mx-4 sm:mx-0 mt-8 space-y-3">
                                    <h2 className="text-sm font-semibold text-foreground">More tutorials</h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {relatedTutorials.slice(0, 3).map((rel) => (
                                            <Link
                                                key={rel.id}
                                                href={`/tutorials/${rel.slug}`}
                                                className="p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors flex flex-col gap-1.5"
                                            >
                                                {rel.technology && (
                                                    <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                                                        {rel.technology}
                                                    </span>
                                                )}
                                                <span className="text-sm font-semibold text-foreground line-clamp-2">
                                                    {rel.title}
                                                </span>
                                                {rel.description && (
                                                    <span className="text-xs text-muted-foreground line-clamp-2">
                                                        {rel.description}
                                                    </span>
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* AspirantBook CTA card */}
                            <section className="tutorial-print-hide mx-4 sm:mx-0 mt-8 p-5 rounded-xl border border-border bg-muted/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <h2 className="text-sm font-semibold text-foreground">
                                        Continue preparing with AspirantBook
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Practice with mock tests, structured courses, and interactive study notes.
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link href="/courses" className="px-3 py-2 rounded-lg border border-border bg-card text-xs font-medium text-foreground hover:bg-muted">
                                        Courses
                                    </Link>
                                    <Link href="/test-series" className="px-3 py-2 rounded-lg border border-border bg-card text-xs font-medium text-foreground hover:bg-muted">
                                        Test Series
                                    </Link>
                                    <Link href="/tutorials" className="px-3 py-2 rounded-lg bg-[color:var(--tutorial-primary,#3b2fd6)] text-white text-xs font-medium hover:opacity-90">
                                        All Notes
                                    </Link>
                                </div>
                            </section>
                        </div>
                    )}
                </main>
            </div>
            <AuthwallUnlockToast />
        </div>
    )
}
