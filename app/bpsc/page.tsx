import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  FileText,
  GraduationCap,
  Layers,
  Sparkles,
  Target,
} from "lucide-react"
import {
  BPSC_67TH_META,
  BPSC_67TH_QUESTIONS,
} from "@/data/pyq-solved/bpsc-67th"
import {
  BPSC_68TH_META,
  BPSC_68TH_QUESTIONS,
} from "@/data/pyq-solved/bpsc-68th"
import {
  BPSC_69TH_META,
  BPSC_69TH_QUESTIONS,
} from "@/data/pyq-solved/bpsc-69th"
import {
  BPSC_70TH_META,
  BPSC_70TH_QUESTIONS,
  BPSC_70TH_SECTIONS,
} from "@/data/pyq-solved/bpsc-70th"
import {
  BPSC_71ST_META,
  BPSC_71ST_QUESTIONS,
  BPSC_71ST_SECTIONS,
} from "@/data/pyq-solved/bpsc-71st"
import { findRelevantSeries, type SeriesPromo } from "@/lib/pyq/series-match"
import {
  SeoJsonLd,
  buildBreadcrumbListJsonLd,
  buildFaqJsonLd,
  buildMetadata,
  canonicalUrl,
  getBaseUrl,
} from "@/lib/seo"
import { PageHeader } from "@/components/ui/redesign/PageHeader"
import { HubTabsStrip } from "@/components/ui/redesign/HubTabsStrip"

export const revalidate = 3600

const QUESTIONS_PER_SET = 10
const BPSC_71ST_SETS = Math.ceil(BPSC_71ST_QUESTIONS.length / QUESTIONS_PER_SET)
const BPSC_70TH_SETS = Math.ceil(BPSC_70TH_QUESTIONS.length / QUESTIONS_PER_SET)

const BPSC_FAQS = [
  {
    question: "Which solved BPSC Prelims papers are available on AspirantBook?",
    answer:
      "Both the complete 71st BPSC Prelims (150 questions, official final answer key) and the complete 70th BPSC Prelims (150 questions) are available as full solved papers and as 15 interactive 10-question practice sets each.",
  },
  {
    question: "How can I practice BPSC previous year questions set by set?",
    answer:
      "Use the 15 ten-question sets under either 71st BPSC Prelims or 70th BPSC Prelims to revise in focused sessions with option-wise analysis, structured concept explanations, tables, diagrams, and factual notes.",
  },
  {
    question: "Where can I find the full BPSC PYQ PDF archive and mock test series?",
    answer:
      "Browse the BPSC PYQ archive at /pyqs/bpsc for downloadable previous year question papers, explore bilingual Q&A at /question-answer/bpsc, and practice timed mock tests in the Test Series section.",
  },
]

const PAGE_TITLE =
  "BPSC Preparation Hub — Solved Prelims Papers, PYQs, Q&A Sets & Mock Tests"
const PAGE_DESCRIPTION =
  "Prepare for BPSC Combined Competitive Exam with complete 71st & 70th BPSC Prelims solved papers (300 questions), 30 ten-question practice sets, Bihar Special PYQ archive, bilingual Q&A, and mock test series."

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    canonicalPath: "/bpsc",
    isPublished: true,
    isIndexable: true,
    keywords: [
      "BPSC",
      "BPSC Prelims",
      "71st BPSC Prelims solved paper",
      "70th BPSC Prelims solved paper",
      "BPSC PYQ",
      "BPSC previous year questions",
      "BPSC mock test series",
      "Bihar Special GK",
      "BPSC question answer",
    ],
  })
}

async function loadRecommendedBpscSeries(): Promise<SeriesPromo | null> {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return null
  }
  try {
    return await findRelevantSeries("BPSC Prelims")
  } catch (err) {
    console.warn("[bpsc-hub] Could not load recommended BPSC test series:", err)
    return null
  }
}

export default async function BpscHubPage() {
  const baseUrl = getBaseUrl()
  const pageUrl = canonicalUrl("/bpsc", baseUrl) || "/bpsc"
  const recommendedSeries = await loadRecommendedBpscSeries()

  const collectionSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "BPSC Preparation Hub",
    description: PAGE_DESCRIPTION,
    url: pageUrl,
    about: {
      "@type": "Thing",
      name: "Bihar Public Service Commission (BPSC) Exam",
    },
    hasPart: [
      {
        "@type": "LearningResource",
        name: BPSC_71ST_META.title,
        url: canonicalUrl("/pyqs/71st-bpsc-prelims-solved", baseUrl) || "/pyqs/71st-bpsc-prelims-solved",
      },
      {
        "@type": "LearningResource",
        name: BPSC_70TH_META.title,
        url: canonicalUrl("/pyqs/70th-bpsc-prelims-solved", baseUrl) || "/pyqs/70th-bpsc-prelims-solved",
      },
      {
        "@type": "LearningResource",
        name: BPSC_69TH_META.title,
        url: canonicalUrl("/pyqs/69th-bpsc-prelims-solved", baseUrl) || "/pyqs/69th-bpsc-prelims-solved",
      },
      {
        "@type": "LearningResource",
        name: BPSC_68TH_META.title,
        url: canonicalUrl("/pyqs/68th-bpsc-prelims-solved", baseUrl) || "/pyqs/68th-bpsc-prelims-solved",
      },
      {
        "@type": "LearningResource",
        name: BPSC_67TH_META.title,
        url: canonicalUrl("/pyqs/67th-bpsc-prelims-solved", baseUrl) || "/pyqs/67th-bpsc-prelims-solved",
      },
      {
        "@type": "CollectionPage",
        name: "BPSC Previous Year Question Papers (PYQs)",
        url: canonicalUrl("/pyqs/bpsc", baseUrl) || "/pyqs/bpsc",
      },
      {
        "@type": "CollectionPage",
        name: "BPSC Previous Year Questions & Answers",
        url: canonicalUrl("/question-answer/bpsc", baseUrl) || "/question-answer/bpsc",
      },
    ],
  }

  const breadcrumbSchema = buildBreadcrumbListJsonLd([
    { name: "Home", url: canonicalUrl("/", baseUrl) || "/" },
    { name: "BPSC Hub", url: pageUrl },
  ])

  const faqSchema = buildFaqJsonLd(BPSC_FAQS)

  return (
    <div className="space-y-5 sm:space-y-6 pb-8">
      <SeoJsonLd schemas={[collectionSchema, breadcrumbSchema, faqSchema]} />

      <PageHeader
        title="BPSC Preparation Hub"
        subtitle="Complete solved Prelims papers, 10-question interactive practice sets, previous year question papers, Q&A archives, and mock tests for Bihar Public Service Commission aspirants."
        actions={
          <Link
            href="/pyqs/bpsc"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-sm font-semibold text-foreground hover:border-primary hover:bg-primary/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>BPSC PYQ Archive</span>
          </Link>
        }
      />

      <HubTabsStrip />

      {/* Key resource quick cards */}
      <section
        aria-label="Core BPSC study resources"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        <Link
          href="/pyqs/71st-bpsc-prelims-solved"
          className="group flex min-h-[44px] flex-col justify-between gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
              {BPSC_71ST_QUESTIONS.length} Qs
            </span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">71st BPSC Prelims Solved</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Set H with official final answer key, diagrams &amp; print-ready layout.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            <span>Open full paper</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/pyqs/70th-bpsc-prelims-solved"
          className="group flex min-h-[44px] flex-col justify-between gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground">
              {BPSC_70TH_QUESTIONS.length} Qs
            </span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">70th BPSC Prelims Solved</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Complete analysis with factual corrections, flowcharts &amp; Bihar Special notes.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            <span>Open full paper</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/pyqs/69th-bpsc-prelims-solved"
          className="group flex min-h-[44px] flex-col justify-between gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
              {BPSC_69TH_QUESTIONS.length} Qs
            </span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">69th BPSC Prelims Solved</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Series A complete scrolling paper with interactive MCQs &amp; answer key notes.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            <span>Open full paper</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/pyqs/68th-bpsc-prelims-solved"
          className="group flex min-h-[44px] flex-col justify-between gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground">
              {BPSC_68TH_QUESTIONS.length} Qs
            </span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">68th BPSC Prelims Solved</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Series B Phase 1 (Q1–Q25) with 5-option MCQs, expanded tables &amp; Bihar notes.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            <span>Open Phase 1</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/pyqs/67th-bpsc-prelims-solved"
          className="group flex min-h-[44px] flex-col justify-between gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
              {BPSC_67TH_QUESTIONS.length} Qs
            </span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">67th BPSC Prelims Solved</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              All 150 questions: Q1–Q60 expanded 5-option MCQs &amp; Q61–Q150 fact-focused notes.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            <span>Open full paper</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/question-answer/bpsc"
          className="group flex min-h-[44px] flex-col justify-between gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-secondary-foreground">
              Q&amp;A
            </span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">BPSC Q&amp;A Question Bank</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Browse individual BPSC questions by subject, topic &amp; year.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            <span>Explore Q&amp;A</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href={recommendedSeries ? `/test-series/${recommendedSeries.slug}` : "/test-series?goal=upsc,bpsc"}
          className="group flex min-h-[44px] flex-col justify-between gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
              <Target className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
              Mocks
            </span>
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">
              {recommendedSeries ? recommendedSeries.title : "BPSC Mock Test Series"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {recommendedSeries
                ? `${recommendedSeries.totalTests} tests (${recommendedSeries.freeTests} free) in exam-like interface.`
                : "Timed Prelims mock tests and full-length practice series."}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            <span>{recommendedSeries ? "View test series" : "Browse test series"}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>
      </section>

      {/* 71st BPSC Prelims — 15 interactive sets */}
      <section
        data-testid="bpsc-hub-71st-sets"
        className="rounded-2xl border border-primary/25 bg-card p-4 sm:p-5 space-y-4 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              {BPSC_71ST_META.year} · Set H · {BPSC_71ST_QUESTIONS.length} Questions
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-foreground">
              {BPSC_71ST_META.title}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl">
              {BPSC_71ST_META.subtitle}
            </p>
          </div>
          <Link
            href="/pyqs/71st-bpsc-prelims-solved"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-primary px-4 text-xs sm:text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Full 150-Q Paper</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {Array.from({ length: BPSC_71ST_SETS }, (_, idx) => {
            const setNum = idx + 1
            const startQ = idx * QUESTIONS_PER_SET + 1
            const endQ = Math.min(startQ + QUESTIONS_PER_SET - 1, BPSC_71ST_QUESTIONS.length)
            return (
              <Link
                key={setNum}
                href={`/question-answer/71st-bpsc-prelims/set-${setNum}`}
                className="flex min-h-[48px] flex-col items-center justify-center rounded-xl border border-border bg-background px-2.5 py-2 text-center transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="text-xs font-bold text-foreground">Set {setNum}</span>
                <span className="text-[11px] text-muted-foreground">
                  Q{startQ}–Q{endQ}
                </span>
              </Link>
            )
          })}
        </div>

        {BPSC_71ST_SECTIONS.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {BPSC_71ST_SECTIONS.map((sec) => (
              <span
                key={sec.code}
                className="rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground"
              >
                {sec.title} ({sec.count})
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 70th BPSC Prelims — 15 interactive sets */}
      <section
        data-testid="bpsc-hub-70th-sets"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {BPSC_70TH_META.year} · Complete Q1–Q{BPSC_70TH_QUESTIONS.length}
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-foreground">
              {BPSC_70TH_META.title}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl">
              {BPSC_70TH_META.subtitle}
            </p>
          </div>
          <Link
            href="/pyqs/70th-bpsc-prelims-solved"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-secondary px-4 text-xs sm:text-sm font-semibold text-secondary-foreground hover:border-primary hover:bg-primary/5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Full Solved Paper</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {Array.from({ length: BPSC_70TH_SETS }, (_, idx) => {
            const setNum = idx + 1
            const startQ = idx * QUESTIONS_PER_SET + 1
            const endQ = Math.min(startQ + QUESTIONS_PER_SET - 1, BPSC_70TH_QUESTIONS.length)
            return (
              <Link
                key={setNum}
                href={`/question-answer/70th-bpsc-prelims/set-${setNum}`}
                className="flex min-h-[48px] flex-col items-center justify-center rounded-xl border border-border bg-background px-2.5 py-2 text-center transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="text-xs font-bold text-foreground">Set {setNum}</span>
                <span className="text-[11px] text-muted-foreground">
                  Q{startQ}–Q{endQ}
                </span>
              </Link>
            )
          })}
        </div>

        {BPSC_70TH_SECTIONS.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {BPSC_70TH_SECTIONS.map((sec) => (
              <span
                key={sec.code}
                className="rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground"
              >
                {sec.title} ({sec.count})
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Related internal links */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3 shadow-xs">
        <h2 className="text-base font-extrabold text-foreground">
          More BPSC Study Resources
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            { href: "/pyqs/bpsc", label: "BPSC PYQ Papers Archive", icon: FileText },
            { href: "/question-answer/hi", label: "Hindi Q&A Bank", icon: BookOpen },
            { href: "/current-affairs-quizzes", label: "Current Affairs Quizzes", icon: Sparkles },
            { href: "/courses", label: "BPSC & Exam Courses", icon: GraduationCap },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            )
          })}
        </div>
      </section>

      {/* FAQs matching FAQPage JSON-LD */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3 shadow-xs">
        <h2 className="text-base font-extrabold text-foreground">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {BPSC_FAQS.map((faq) => (
            <div key={faq.question} className="border-b border-border pb-3 last:border-b-0 last:pb-0">
              <h3 className="text-sm font-bold text-foreground">{faq.question}</h3>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
