"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    BookOpen,
    FileText,
    Search,
    ChevronDown,
    ChevronUp,
    Play,
    Plus,
    Layers,
    X,
} from "lucide-react"
import { cleanDescriptionSnippet, formatDate, pluralize } from "@/lib/utils"
import { deriveLessonSlug } from "@/lib/tutorials/lesson-slug"
import { GoalSelectorBar } from "@/components/goals/GoalSelectorBar"
import { PageHeader } from "@/components/ui/redesign/PageHeader"
import { HubTabsStrip } from "@/components/ui/redesign/HubTabsStrip"
import { ChipScroller, chipClassName } from "@/components/ui/redesign/ChipScroller"
import { FilterSheet } from "@/components/ui/redesign/FilterSheet"
import { EmptyState } from "@/components/ui/redesign/EmptyState"

interface Lesson {
    id: string
    title: string
    type?: string
    videoUrl?: string | null
}

interface Chapter {
    id: string
    title: string
    order?: number
    lessons: Lesson[]
}

export interface TutorialItem {
    id: string
    title: string
    slug: string
    description?: string | null
    status: string
    difficulty: string
    technology?: string | null
    createdAt?: string | Date
    updatedAt?: string | Date
    chapters?: Chapter[]
    _count?: {
        enrollments: number
    }
}

interface TutorialsClientViewProps {
    initialTutorials: TutorialItem[]
    userRole?: string | null
    currentGoal?: string | null
    goalIds?: string[]
}

export function TutorialsClientView({ initialTutorials, userRole, currentGoal, goalIds = [] }: TutorialsClientViewProps) {
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState("ALL")
    const [selectedDifficulty, setSelectedDifficulty] = useState("ALL")
    const [expandedTutorialId, setExpandedTutorialId] = useState<string | null>(null)
    const [filterSheetOpen, setFilterSheetOpen] = useState(false)

    const canEdit = userRole === "ADMIN" || userRole === "TEACHER"

    const categories = useMemo(() => {
        const set = new Set<string>()
        initialTutorials.forEach((t) => {
            if (t.technology) {
                t.technology
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .forEach((tech) => set.add(tech))
            }
        })
        return ["ALL", ...Array.from(set)]
    }, [initialTutorials])

    const filteredTutorials = useMemo(() => {
        return initialTutorials.filter((tutorial) => {
            const matchesSearch =
                !searchQuery ||
                tutorial.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (tutorial.description && tutorial.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (tutorial.technology && tutorial.technology.toLowerCase().includes(searchQuery.toLowerCase()))

            const matchesCategory =
                selectedCategory === "ALL" ||
                (tutorial.technology &&
                    tutorial.technology
                        .toLowerCase()
                        .split(",")
                        .map((s) => s.trim())
                        .includes(selectedCategory.toLowerCase()))

            const matchesDifficulty =
                selectedDifficulty === "ALL" ||
                tutorial.difficulty.toUpperCase() === selectedDifficulty.toUpperCase()

            return matchesSearch && matchesCategory && matchesDifficulty
        })
    }, [initialTutorials, searchQuery, selectedCategory, selectedDifficulty])

    const toggleExpand = (id: string) => {
        setExpandedTutorialId((prev) => (prev === id ? null : id))
    }

    const resetFilters = () => {
        setSearchQuery("")
        setSelectedCategory("ALL")
        setSelectedDifficulty("ALL")
    }

    const hasActiveFilters = Boolean(searchQuery.trim() || selectedCategory !== "ALL" || selectedDifficulty !== "ALL")
    const activeFilterCount = selectedDifficulty !== "ALL" ? 1 : 0

    const difficultySelect = (mobile: boolean) => (
        <label className={mobile ? "block space-y-1.5" : "contents"}>
            {mobile && <span className="text-xs font-semibold text-muted-foreground">Difficulty</span>}
            <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                aria-label="Filter tutorials by difficulty"
                className={`${mobile ? "w-full min-h-[44px]" : "w-auto min-h-[40px]"} px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer`}
            >
                <option value="ALL">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
            </select>
        </label>
    )

    return (
        <div className="space-y-2 sm:space-y-4">
            <PageHeader
                title="Interactive UPSC & BPSC Subject Notes & Revision Guides"
                subtitle="Explore in-depth UPSC & BPSC notes covering History, Polity, Geography, Biology, and Bihar GK with interactive diagrams and step-by-step revision guides."
                eyebrow={
                    <>
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Interactive Notes • Subject-Wise Revision</span>
                    </>
                }
                actions={
                    canEdit ? (
                        <div className="flex items-center gap-2">
                            <Button asChild variant="outline" size="sm">
                                <Link href="/admin/tutorials">
                                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                                    Tutorial Studio
                                </Link>
                            </Button>
                            <Button asChild size="sm">
                                <Link href="/admin/tutorials/new">
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                    + Create Tutorial
                                </Link>
                            </Button>
                        </div>
                    ) : undefined
                }
            />

            <HubTabsStrip />

            {/* Compact Goal Selector - no stray scrollbar */}
            <GoalSelectorBar
                title="Target Exams & Tutorials"
                compact={true}
            />

            {/* Search & Filter Bar */}
            <div className="space-y-2.5 sm:rounded-2xl sm:border sm:border-border sm:bg-card sm:p-3.5 sm:shadow-xs">
                <div className="flex items-center gap-2">
                    <div className="relative flex-1 min-w-0">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
                        <input
                            type="text"
                            placeholder="Search tutorials by title, topic, or keyword..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full min-h-[44px] sm:min-h-[40px] pl-10 pr-9 py-2 text-sm bg-card border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary text-foreground placeholder:text-muted-foreground transition-colors"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                aria-label="Clear search"
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <div className="lg:hidden">
                        <FilterSheet
                            open={filterSheetOpen}
                            onOpenChange={setFilterSheetOpen}
                            activeCount={activeFilterCount}
                            onReset={resetFilters}
                            title="Filter Tutorials"
                            testId="tutorials-filter-sheet"
                        >
                            {difficultySelect(true)}
                        </FilterSheet>
                    </div>

                    <div className="hidden lg:flex items-center gap-2 shrink-0">
                        {difficultySelect(false)}
                    </div>
                </div>

                {/* Single horizontal topic chip row */}
                <ChipScroller ariaLabel="Tutorial topics">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            aria-pressed={selectedCategory === cat}
                            className={chipClassName(selectedCategory === cat)}
                        >
                            {cat === "ALL" ? "All Topics" : cat}
                        </button>
                    ))}
                </ChipScroller>

                {hasActiveFilters && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {selectedCategory !== "ALL" && (
                            <button
                                type="button"
                                onClick={() => setSelectedCategory("ALL")}
                                className="inline-flex items-center gap-1 rounded-xl bg-accent text-accent-foreground border border-primary/20 px-2.5 min-h-[32px] text-xs font-semibold"
                            >
                                <span>{selectedCategory}</span>
                                <X className="w-3 h-3" aria-hidden="true" />
                            </button>
                        )}
                        {selectedDifficulty !== "ALL" && (
                            <button
                                type="button"
                                onClick={() => setSelectedDifficulty("ALL")}
                                className="inline-flex items-center gap-1 rounded-xl bg-accent text-accent-foreground border border-primary/20 px-2.5 min-h-[32px] text-xs font-semibold"
                            >
                                <span>{selectedDifficulty}</span>
                                <X className="w-3 h-3" aria-hidden="true" />
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="text-xs text-primary hover:underline font-semibold px-2 min-h-[32px] ml-auto"
                        >
                            Reset Filters
                        </button>
                    </div>
                )}
            </div>

            {/* Tutorials Grid */}
            {filteredTutorials.length === 0 ? (
                hasActiveFilters ? (
                    <EmptyState
                        variant="filtered"
                        testId="tutorials-empty-state"
                        icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
                        title="No matching tutorials found"
                        description={`No tutorials matched${searchQuery ? ` "${searchQuery}"` : " your selected filters"}. Try clearing search or selecting a different topic.`}
                        actions={
                            <Button variant="outline" onClick={resetFilters}>
                                Reset Filters
                            </Button>
                        }
                    />
                ) : goalIds.length > 0 || currentGoal ? (
                    <EmptyState
                        variant="empty"
                        testId="tutorials-empty-state"
                        icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
                        title={`No tutorials for ${(currentGoal || goalIds[0] || "").toUpperCase()} yet`}
                        description={`We haven't published reading tutorials for ${(currentGoal || goalIds[0] || "").toUpperCase()} yet. Explore structured video courses or practice test series for your target exam.`}
                        actions={
                            <>
                                <Button asChild>
                                    <Link href="/courses">Explore Courses</Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href="/test-series">Explore Test Series</Link>
                                </Button>
                                {canEdit && (
                                    <Button asChild variant="secondary">
                                        <Link href="/admin/tutorials/new">+ Create Tutorial</Link>
                                    </Button>
                                )}
                            </>
                        }
                    />
                ) : (
                    <EmptyState
                        variant="empty"
                        testId="tutorials-empty-state"
                        icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
                        title="No Tutorials Found"
                        description="Tutorials authored in Tutorial Studio will appear here."
                        actions={
                            <>
                                <Button asChild variant="outline">
                                    <Link href="/test-series">Explore Test Series</Link>
                                </Button>
                                {canEdit && (
                                    <Button asChild>
                                        <Link href="/admin/tutorials/new">Create Tutorial</Link>
                                    </Button>
                                )}
                            </>
                        }
                    />
                )
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                    {filteredTutorials.map((tutorial) => {
                        const totalLessons =
                            tutorial.chapters?.reduce((sum: number, ch) => sum + ch.lessons.length, 0) || 0
                        const readHref = `/tutorials/${tutorial.slug || tutorial.id}`
                        const isExpanded = expandedTutorialId === tutorial.id

                        return (
                            <Card
                                key={tutorial.id}
                                data-testid="tutorial-card"
                                className="rounded-2xl border border-border bg-card shadow-xs hover:border-primary/40 hover:shadow-md overflow-hidden transition-all h-full flex flex-col"
                            >
                                <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                                    <div className="space-y-2">
                                        {/* Row 1: Badges */}
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-accent text-accent-foreground border border-primary/20 whitespace-nowrap">
                                                {tutorial.technology || "General"}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-muted text-muted-foreground border border-border shrink-0">
                                                {tutorial.difficulty}
                                            </span>
                                            {tutorial.status && (
                                                <Badge
                                                    variant={tutorial.status === "PUBLISHED" ? "success" : "secondary"}
                                                    className="rounded-lg text-[10px] font-semibold px-2 py-0.5"
                                                >
                                                    {tutorial.status}
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Row 2: Title */}
                                        <Link href={readHref} className="block">
                                            <h3 className="text-[15px] leading-[21px] font-bold text-foreground hover:text-primary transition-colors font-devanagari">
                                                {tutorial.title}
                                            </h3>
                                        </Link>

                                        {/* Row 3: Description */}
                                        <p className="text-[13px] leading-[19px] text-muted-foreground line-clamp-2 break-words font-devanagari">
                                            {cleanDescriptionSnippet(tutorial.description, 200)}
                                        </p>

                                        {/* Row 4: Meta */}
                                        <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
                                            <span className="inline-flex items-center gap-1 font-medium text-foreground/90 shrink-0">
                                                <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                                {pluralize(tutorial.chapters?.length || 0, "Chapter")}
                                            </span>
                                            <span aria-hidden="true">•</span>
                                            <span className="font-medium text-foreground/90 shrink-0">
                                                {pluralize(totalLessons, "Text Lesson")}
                                            </span>
                                            {tutorial.updatedAt && (
                                                <>
                                                    <span className="hidden sm:inline shrink-0" aria-hidden="true">•</span>
                                                    <span className="hidden sm:inline shrink-0" suppressHydrationWarning>
                                                        Updated {formatDate(tutorial.updatedAt)}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="pt-2.5 border-t border-border flex items-center justify-between gap-2 flex-wrap">
                                        <div className="flex items-center gap-2">
                                            {tutorial.chapters && tutorial.chapters.length > 0 && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => toggleExpand(tutorial.id)}
                                                    aria-expanded={isExpanded}
                                                >
                                                    Curriculum
                                                    {isExpanded ? (
                                                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                                                    ) : (
                                                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                                                    )}
                                                </Button>
                                            )}

                                            {canEdit && (
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={`/admin/tutorials/${tutorial.id}/edit`}>
                                                        Edit
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>

                                        <Button asChild size="sm" className="w-full sm:w-auto sm:ml-auto">
                                            <Link href={readHref}>
                                                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                                                Start Tutorial
                                            </Link>
                                        </Button>
                                    </div>

                                    {/* Expanded Curriculum Preview */}
                                    {isExpanded && tutorial.chapters && (
                                        <div className="pt-3 border-t border-border space-y-2.5">
                                            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                                Curriculum Outline ({pluralize(tutorial.chapters.length, "Chapter")} • {pluralize(totalLessons, "Lesson")})
                                            </div>
                                            <div className="grid grid-cols-1 gap-2">
                                                {tutorial.chapters.map((ch, chIdx) => (
                                                    <div
                                                        key={ch.id}
                                                        className="p-3 rounded-xl bg-muted/40 border border-border"
                                                    >
                                                        <div className="font-semibold text-xs text-foreground flex items-center gap-2 mb-1.5">
                                                            <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold shrink-0">
                                                                {chIdx + 1}
                                                            </span>
                                                            <span className="truncate">{ch.title}</span>
                                                        </div>
                                                        <div className="space-y-1 pl-7">
                                                            {ch.lessons.map((lesson) => (
                                                                <Link
                                                                    key={lesson.id}
                                                                    href={`/tutorials/${tutorial.slug || tutorial.id}/${deriveLessonSlug(lesson)}`}
                                                                    className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1.5 py-0.5 truncate transition-colors"
                                                                >
                                                                    <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                                                                    <span className="truncate">{lesson.title}</span>
                                                                </Link>
                                                            ))}
                                                            {ch.lessons.length === 0 && (
                                                                <span className="text-[11px] text-muted-foreground italic">
                                                                    No lessons yet
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
