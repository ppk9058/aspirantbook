import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { slugify, examHubPath, subjectHubPath, qaPath } from "@/lib/modules/content-engine/paths"
import { parsePagination, pageHref, pageWindow } from "@/lib/pyq/pagination"
import { escapeHtml } from "@/lib/pyq/render"
import { PerPageSelector } from "@/components/pyq/PerPageSelector"
import LanguageToggle from "@/components/question-answer/LanguageToggle"
import { PassBanner } from "@/components/test-series/PassBanner"
import { Badge } from "@/components/ui/badge"
import {
  BookOpenCheck,
  Building2,
  CalendarDays,
  Layers,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  ArrowRight,
  Filter,
  X,
} from "lucide-react"
import type { Metadata } from "next"
import { getBaseUrl } from "@/lib/seo/core"
import { PageHeader } from "@/components/ui/redesign/PageHeader"
import { HubTabsStrip } from "@/components/ui/redesign/HubTabsStrip"
import { ChipScroller } from "@/components/ui/redesign/ChipScroller"
import { chipClassName } from "@/components/ui/redesign/chip-styles"
import { EmptyState } from "@/components/ui/redesign/EmptyState"

export const revalidate = 3600 // 1 hour ISR cache

const BASE_URL = getBaseUrl()
const BASE_PATH = "/question-answer"

interface SearchParams {
  page?: string
  per?: string
  exam?: string
  year?: string
  subject?: string
  topic?: string
}

function spToStrings(sp: Record<string, string | string[] | undefined>): SearchParams {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
  return {
    page: one(sp.page),
    per: one(sp.per),
    exam: one(sp.exam),
    year: one(sp.year),
    subject: one(sp.subject),
    topic: one(sp.topic),
  }
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
  const sp = spToStrings(await searchParams)
  const params = new URLSearchParams()
  if (sp.exam) params.set("exam", sp.exam)
  if (sp.year) params.set("year", sp.year)
  if (sp.subject) params.set("subject", sp.subject)
  if (sp.topic) params.set("topic", sp.topic)
  if (sp.page && Number(sp.page) > 1) params.set("page", sp.page)
  if (sp.per && sp.per !== "20") params.set("per", sp.per)

  const qs = params.toString()
  const canonicalUrl = BASE_URL
    ? `${BASE_URL}${BASE_PATH}${qs ? `?${qs}` : ""}`
    : `${BASE_PATH}${qs ? `?${qs}` : ""}`

  const baseEn = BASE_URL ? `${BASE_URL}/question-answer` : "/question-answer"
  const baseHi = BASE_URL ? `${BASE_URL}/question-answer/hi` : "/question-answer/hi"

  return {
    title: "Competitive Exam Previous Year Questions (PYQs)",
    description:
      "Explore authentic previous year questions, answer keys, and detailed solutions for UPSC CSE, BPSC, UPPCS, RAS, and SSC CGL.",
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: baseEn,
        hi: baseHi,
        "x-default": baseEn,
      },
    },
  }
}

const pubWhere = { isPublished: true } as const

async function loadQuestionsData(sp: SearchParams) {
  const where: Record<string, unknown> = {
    ...pubWhere,
    slug: { not: null },
  }

  if (sp.exam) where.exam = { equals: sp.exam, mode: "insensitive" }
  if (sp.year) where.year = sp.year
  if (sp.subject) where.sub = { equals: sp.subject, mode: "insensitive" }
  if (sp.topic) {
    where.OR = [
      { top: { contains: sp.topic, mode: "insensitive" } },
      { q: { contains: sp.topic, mode: "insensitive" } },
    ]
  }

  const [total, examFacets, yearFacets, subjectFacets] = await Promise.all([
    prisma.contentEngineQuestion.count({ where }).catch(() => 0),
    prisma.contentEngineQuestion
      .groupBy({
        by: ["exam"],
        where: { isPublished: true, exam: { not: null } },
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
      })
      .catch(() => []),
    prisma.contentEngineQuestion
      .groupBy({
        by: ["year"],
        where: { isPublished: true, year: { not: null } },
        _count: { id: true },
        orderBy: { year: "desc" },
      })
      .catch(() => []),
    prisma.contentEngineQuestion
      .groupBy({
        by: ["sub"],
        where: { isPublished: true, sub: { not: null } },
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
      })
      .catch(() => []),
  ])

  const { page, per, skip, take } = parsePagination(sp, total)

  const questions = await prisma.contentEngineQuestion
    .findMany({
      where,
      skip,
      take,
      orderBy: { publishedAt: "desc" },
      select: {
        id: true,
        shortId: true,
        slug: true,
        q: true,
        sub: true,
        top: true,
        exam: true,
        year: true,
      },
    })
    .catch(() => [])

  return {
    questions,
    total,
    page,
    per,
    examFacets: examFacets
      .filter((f) => Boolean(f.exam))
      .map((f) => ({ value: f.exam as string, count: f._count.id })),
    yearFacets: yearFacets
      .filter((f) => Boolean(f.year))
      .map((f) => ({ value: f.year as string, count: f._count.id })),
    subjectFacets: subjectFacets
      .filter((f) => Boolean(f.sub))
      .map((f) => ({ value: f.sub as string, count: f._count.id })),
  }
}

function HubChip({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={chipClassName(active)}
    >
      {children}
    </Link>
  )
}

export default async function QuestionAnswerHomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = spToStrings(await searchParams)
  const data = await loadQuestionsData(sp)

  const toggleParams = new URLSearchParams()
  if (sp.exam) toggleParams.set("exam", sp.exam)
  if (sp.year) toggleParams.set("year", sp.year)
  if (sp.subject) toggleParams.set("subject", sp.subject)
  if (sp.topic) toggleParams.set("topic", sp.topic)
  if (sp.page && Number(sp.page) > 1) toggleParams.set("page", sp.page)
  if (sp.per && sp.per !== "20") toggleParams.set("per", sp.per)
  const toggleSearch = toggleParams.toString()

  const totalPages = Math.max(1, Math.ceil(data.total / data.per))
  const activeFilters: Record<string, string | undefined> = {
    exam: sp.exam,
    year: sp.year,
    subject: sp.subject,
    topic: sp.topic,
  }
  const filterParams = Object.fromEntries(Object.entries(activeFilters).filter(([, v]) => v))
  const hasActiveFilters = Object.keys(filterParams).length > 0
  const pagesList = pageWindow(data.page, totalPages)

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5 max-w-7xl space-y-3 sm:space-y-5">
      {/* Compact Page Header */}
      <PageHeader
        title="Question Answers"
        subtitle="Previous year questions with verified solutions, official answer keys, and structured explanations for competitive exams."
        actions={<LanguageToggle search={toggleSearch} />}
      />

      <HubTabsStrip />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 min-w-0 space-y-3 sm:space-y-4">
          {/* 71st BPSC Prelims — 15 Sets (10 Questions Each) */}
          <section
            data-testid="qa-bpsc-71st-sets"
            className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/5 via-card to-teal-500/5 p-4 sm:p-5 space-y-3 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
                  71st BPSC Prelims · Set H · 150 Questions
                </p>
                <h2 className="text-sm sm:text-base font-black text-foreground">
                  Practice in 15 Sets (10 Questions Each)
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/bpsc"
                  data-track="nav_click"
                  data-track-item="bpsc_hub"
                  data-track-feature="qna"
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-bold text-foreground hover:text-primary hover:underline whitespace-nowrap"
                >
                  <span>BPSC Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/pyqs/71st-bpsc-prelims-solved"
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-bold text-primary hover:underline whitespace-nowrap"
                >
                  <span>Full 150-Q Paper</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {Array.from({ length: 15 }, (_, idx) => {
                const n = idx + 1
                const s = idx * 10 + 1
                const e = s + 9
                return (
                  <Link
                    key={n}
                    href={`/question-answer/71st-bpsc-prelims/set-${n}`}
                    className="rounded-xl border border-border bg-card hover:border-primary hover:bg-primary/5 px-2.5 py-2 text-center transition-colors"
                  >
                    <span className="block text-xs font-extrabold text-foreground">Set {n}</span>
                    <span className="block text-[10px] text-muted-foreground">Q{s}–{e}</span>
                  </Link>
                )
              })}
            </div>
          </section>

          {/* 70th BPSC Prelims — Sets (10 Questions Each, Complete Q1–150) */}
          <section
            data-testid="qa-bpsc-70th-sets"
            className="rounded-2xl border border-teal-600/25 bg-gradient-to-br from-teal-500/5 via-card to-amber-500/5 p-4 sm:p-5 space-y-3 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  70th BPSC Prelims · Complete (Q1–Q150)
                </p>
                <h2 className="text-sm sm:text-base font-black text-foreground">
                  Practice in 15 Sets (10 Questions Each)
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/bpsc"
                  data-track="nav_click"
                  data-track-item="bpsc_hub"
                  data-track-feature="qna"
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-bold text-foreground hover:text-teal-700 hover:underline whitespace-nowrap"
                >
                  <span>BPSC Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/pyqs/70th-bpsc-prelims-solved"
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
                >
                  <span>Full Solved Paper</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {[
                { n: 1, label: "Q1–10" },
                { n: 2, label: "Q11–20" },
                { n: 3, label: "Q21–30" },
                { n: 4, label: "Q31–40" },
                { n: 5, label: "Q41–50" },
                { n: 6, label: "Q51–60" },
                { n: 7, label: "Q61–70" },
                { n: 8, label: "Q71–80" },
                { n: 9, label: "Q81–90" },
                { n: 10, label: "Q91–100" },
                { n: 11, label: "Q101–110" },
                { n: 12, label: "Q111–120" },
                { n: 13, label: "Q121–130" },
                { n: 14, label: "Q131–140" },
                { n: 15, label: "Q141–150" },
              ].map((s) => (
                <Link
                  key={s.n}
                  href={`/question-answer/70th-bpsc-prelims/set-${s.n}`}
                  className="rounded-xl border border-border bg-card hover:border-teal-600 hover:bg-teal-500/5 px-2.5 py-2 text-center transition-colors"
                >
                  <span className="block text-xs font-extrabold text-foreground">Set {s.n}</span>
                  <span className="block text-[10px] text-muted-foreground">{s.label}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Facet Chip Scrollers (single horizontal scroll row per facet, hidden scrollbar + fade edge) */}
          <div className="rounded-2xl border border-border bg-card p-3 sm:p-4 space-y-2.5 shadow-xs">
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> Exams
              </p>
              <ChipScroller ariaLabel="Filter by exam">
                {data.examFacets.slice(0, 10).map((f) => (
                  <HubChip
                    key={f.value}
                    active={sp.exam?.toLowerCase() === f.value.toLowerCase()}
                    href={pageHref(
                      BASE_PATH,
                      { ...filterParams, exam: sp.exam?.toLowerCase() === f.value.toLowerCase() ? undefined : f.value },
                      1,
                      data.per
                    )}
                  >
                    <span>{f.value}</span>
                    <span className="opacity-75 font-normal">({f.count})</span>
                  </HubChip>
                ))}
              </ChipScroller>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Years
              </p>
              <ChipScroller ariaLabel="Filter by year">
                {data.yearFacets.slice(0, 10).map((f) => (
                  <HubChip
                    key={f.value}
                    active={sp.year === f.value}
                    href={pageHref(
                      BASE_PATH,
                      { ...filterParams, year: sp.year === f.value ? undefined : f.value },
                      1,
                      data.per
                    )}
                  >
                    <span>{f.value}</span>
                    <span className="opacity-75 font-normal">({f.count})</span>
                  </HubChip>
                ))}
              </ChipScroller>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Subjects
              </p>
              <ChipScroller ariaLabel="Filter by subject">
                {data.subjectFacets.slice(0, 10).map((f) => (
                  <HubChip
                    key={f.value}
                    active={sp.subject?.toLowerCase() === f.value.toLowerCase()}
                    href={pageHref(
                      BASE_PATH,
                      { ...filterParams, subject: sp.subject?.toLowerCase() === f.value.toLowerCase() ? undefined : f.value },
                      1,
                      data.per
                    )}
                  >
                    <span>{f.value}</span>
                    <span className="opacity-75 font-normal">({f.count})</span>
                  </HubChip>
                ))}
              </ChipScroller>
            </div>
          </div>

          {/* Active Filter Bar with removable chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-muted/40 border border-border text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-foreground flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-primary" aria-hidden="true" /> Active Filter:
                </span>
                {Object.entries(filterParams).map(([k, v]) => (
                  <Link
                    key={k}
                    href={pageHref(BASE_PATH, { ...filterParams, [k]: undefined }, 1, data.per)}
                    aria-label={`Remove ${k} filter ${v}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-accent text-accent-foreground border border-primary/20 px-2.5 min-h-[32px] text-xs font-semibold hover:bg-muted"
                  >
                    <span>{k}: {v}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <Link
                href={BASE_PATH}
                className="text-primary hover:underline font-semibold min-h-[32px] inline-flex items-center"
              >
                Clear all filters
              </Link>
            </div>
          )}

          {/* Questions Header with PerPageSelector */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <h2 className="text-[18px] leading-[24px] font-bold text-foreground">
              {hasActiveFilters ? "Filtered Questions" : "All Questions"}{" "}
              {data.total > 0 ? `(${data.total})` : ""}
            </h2>
            <PerPageSelector current={data.per} />
          </div>

          {/* Questions List */}
          {data.questions.length === 0 ? (
            hasActiveFilters ? (
              <EmptyState
                variant="filtered"
                testId="qa-empty-state"
                icon={<BookOpenCheck className="w-6 h-6" aria-hidden="true" />}
                title="No questions found"
                description="Try clearing or adjusting your filters to see more results."
                actions={
                  <Link
                    href={BASE_PATH}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-teal-600 transition-colors"
                  >
                    View All Questions
                  </Link>
                }
              />
            ) : (
              <EmptyState
                variant="empty"
                testId="qa-empty-state"
                icon={<BookOpenCheck className="w-6 h-6" aria-hidden="true" />}
                title="No questions published yet"
                description="Verified previous year questions and step-by-step explanations will appear here soon. Explore test series or PYQ papers meanwhile."
                actions={
                  <>
                    <Link
                      href="/pyqs"
                      className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-teal-600 transition-colors"
                    >
                      Browse PYQs
                    </Link>
                    <Link
                      href="/test-series"
                      className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl text-xs font-semibold border border-border bg-card text-foreground hover:bg-muted transition-colors"
                    >
                      Explore Test Series
                    </Link>
                  </>
                }
              />
            )
          ) : (
            <div className="space-y-3">
              {data.questions.map((q) => {
                if (!q.slug || !q.exam) return null
                const url = qaPath("en", q.exam, q.sub, q.slug)
                return (
                  <Link
                    key={q.id}
                    href={url}
                    data-testid="qa-question-card"
                    className="p-4 rounded-2xl border border-border bg-card shadow-xs hover:border-primary/40 hover:shadow-md transition-all block space-y-2 group"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-accent text-accent-foreground border border-primary/20">
                        {q.exam} {q.year || ""}
                      </span>
                      {q.sub && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-medium bg-muted text-foreground border border-border">
                          {q.sub}
                        </span>
                      )}
                      {q.top && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-medium bg-background text-muted-foreground border border-border">
                          {q.top}
                        </span>
                      )}
                    </div>
                    <p className="text-[15px] leading-[22px] font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2 font-devanagari">
                      {q.q}
                    </p>
                  </Link>
                )
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border"
            >
              <div className="text-xs text-muted-foreground">
                Page {data.page} of {totalPages} ({data.total} total)
              </div>

              <div className="flex items-center gap-1.5">
                {data.page > 1 ? (
                  <Link
                    href={pageHref(BASE_PATH, filterParams, data.page - 1, data.per)}
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-border bg-card text-foreground hover:border-primary/50 text-xs font-semibold transition-colors"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Link>
                ) : (
                  <span
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-border/50 bg-muted/30 text-muted-foreground text-xs opacity-50 cursor-not-allowed"
                    aria-disabled="true"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </span>
                )}

                {pagesList.map((p, idx) => (
                  <Link
                    key={idx}
                    href={pageHref(BASE_PATH, filterParams, p, data.per)}
                    aria-current={p === data.page ? "page" : undefined}
                    className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-xs font-semibold border transition-colors ${
                      p === data.page
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card text-foreground border-border hover:border-primary/50"
                    }`}
                  >
                    {p}
                  </Link>
                ))}

                {data.page < totalPages ? (
                  <Link
                    href={pageHref(BASE_PATH, filterParams, data.page + 1, data.per)}
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-border bg-card text-foreground hover:border-primary/50 text-xs font-semibold transition-colors"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <span
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-border/50 bg-muted/30 text-muted-foreground text-xs opacity-50 cursor-not-allowed"
                    aria-disabled="true"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </span>
                )}
              </div>
            </nav>
          )}
        </div>

        {/* Sidebar Column */}
        <aside className="lg:col-span-4 min-w-0 space-y-6">
          <div className="lg:sticky lg:top-[76px] space-y-6">
            {/* Pass Banner */}
            <PassBanner />

            {/* Browse by Examination */}
            <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary" />
                <span>Browse by Examination</span>
              </h3>
              <div className="divide-y divide-border text-xs">
                {data.examFacets.slice(0, 8).map((e) => (
                  <Link
                    key={e.value}
                    href={examHubPath("en", e.value)}
                    className="py-2.5 flex items-center justify-between group hover:text-primary transition-colors"
                  >
                    <span className="font-medium text-foreground group-hover:text-primary">{e.value}</span>
                    <span className="text-muted-foreground">({e.count})</span>
                  </Link>
                ))}
              </div>
            </section>

            {/* Browse by Subject */}
            <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                <span>Browse by Subject</span>
              </h3>
              <div className="divide-y divide-border text-xs">
                {data.subjectFacets.slice(0, 8).map((s) => (
                  <Link
                    key={s.value}
                    href={subjectHubPath("en", "all", s.value)}
                    className="py-2.5 flex items-center justify-between group hover:text-primary transition-colors"
                  >
                    <span className="font-medium text-foreground group-hover:text-primary">{s.value}</span>
                    <span className="text-muted-foreground">({s.count})</span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </aside>
      </div>
    </div>
  )
}
