import { prisma } from "@/lib/prisma"
import { notFound, permanentRedirect } from "next/navigation"
import Link from "next/link"
import { unslugify, slugify, examHubPath, yearHubPath, qaPath } from "@/lib/modules/content-engine/paths"
import { resolveExamBySlug } from "@/lib/modules/content-engine/db-service"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, BookOpenCheck, Calendar, GraduationCap, Layers, BookOpen } from "lucide-react"
import { Metadata } from "next"
import LanguageToggle from "@/components/question-answer/LanguageToggle"
import { SeoJsonLd, buildBreadcrumbListJsonLd, buildMetadata, canonicalUrl, getBaseUrl, SITE_NAME } from "@/lib/seo"

export const dynamic = "force-static"
export const revalidate = 3600

export async function generateStaticParams() {
  try {
    const exams = await prisma.contentEngineQuestion.groupBy({
      by: ["exam"],
      where: { isPublished: true, exam: { not: null } },
    })
    return exams.filter((e) => Boolean(e.exam)).map((e) => ({ exam: slugify(e.exam!) }))
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ exam: string }>
}): Promise<Metadata> {
  const { exam: examSlug } = await params
  const resolvedExam = await resolveExamBySlug(examSlug)
  const examName = resolvedExam || unslugify(examSlug)
  const canonicalPath = examHubPath("en", resolvedExam || examSlug)
  const canonical = canonicalUrl(canonicalPath)
  const isIndexable = Boolean(resolvedExam && canonical)

  const meta = buildMetadata({
    title: `${examName} Previous Year Questions (PYQs)`,
    description: `Complete archive of ${examName} previous year exam questions with verified solutions, answer keys, and year-wise breakdown.`,
    openGraph: {
      title: `${examName} Previous Year Questions (PYQs) | ${SITE_NAME}`,
    },
    canonicalPath,
    isPublished: true,
    isIndexable,
  })

  if (!isIndexable) {
    return { ...meta, alternates: undefined, robots: "noindex, follow" }
  }

  return {
    ...meta,
    alternates: { canonical },
    robots: "index, follow",
  }
}

export default async function ExamHubPage({
  params,
}: {
  params: Promise<{ exam: string }>
}) {
  const { exam: examSlug } = await params
  if (examSlug.toLowerCase() === "up") {
    permanentRedirect("/question-answer/uppcs")
  }
  const resolvedExam = await resolveExamBySlug(examSlug)

  if (!resolvedExam) {
    const q = await prisma.contentEngineQuestion.findFirst({
      where: {
        OR: [{ slug: examSlug }, { shortId: examSlug }],
        isPublished: true,
      },
      select: { exam: true, sub: true, slug: true },
    })
    if (q && q.slug) {
      permanentRedirect(qaPath("en", q.exam, q.sub, q.slug))
    }
    notFound()
  }

  const canonicalExamSlug = slugify(resolvedExam)
  if (examSlug !== canonicalExamSlug) {
    permanentRedirect(examHubPath("en", resolvedExam))
  }

  const [questions, years, subjects] = await Promise.all([
    prisma.contentEngineQuestion.findMany({
      where: {
        isPublished: true,
        slug: { not: null },
        exam: { equals: resolvedExam, mode: "insensitive" },
      },
      take: 20,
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
    }),
    prisma.contentEngineQuestion.groupBy({
      by: ["year"],
      where: {
        isPublished: true,
        year: { not: null },
        exam: { equals: resolvedExam, mode: "insensitive" },
      },
      _count: { id: true },
      orderBy: { year: "desc" },
    }),
    prisma.contentEngineQuestion.groupBy({
      by: ["sub"],
      where: {
        isPublished: true,
        exam: { equals: resolvedExam, mode: "insensitive" },
      },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    }),
  ])

  if (questions.length === 0 && years.length === 0) {
    notFound()
  }

  const realExamName = questions[0]?.exam || resolvedExam
  const isBpscExam = slugify(realExamName).toLowerCase() === "bpsc"
  const baseUrl = getBaseUrl()
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: "Home", url: canonicalUrl("/question-answer", baseUrl) || "/question-answer" },
    {
      name: realExamName,
      url: canonicalUrl(examHubPath("en", realExamName), baseUrl) || examHubPath("en", realExamName),
    },
  ])

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl space-y-10">
      <SeoJsonLd schemas={[breadcrumbJsonLd]} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground">
            <Link href="/question-answer" className="hover:text-foreground">
              Home
            </Link>{" "}
            &gt; <span className="text-foreground">{realExamName}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground">
            {realExamName} Previous Year Questions
          </h1>
          <p className="text-sm text-muted-foreground">
            Browse all official questions from {realExamName} papers with subject categorization and detailed explanations.
          </p>
        </div>
        <LanguageToggle />
      </div>

      {/* BPSC solved papers & hub cross-links (BPSC hub only) */}
      {isBpscExam && (
        <section
          data-testid="qa-exam-bpsc-solved"
          className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/5 via-card to-teal-500/5 p-4 sm:p-5 space-y-4 shadow-xs"
        >
          <div className="space-y-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
              BPSC Prelims · Solved Papers &amp; Practice
            </p>
            <h2 className="text-base sm:text-lg font-black text-foreground">
              Full Solved BPSC Prelims Papers (150 Questions Each)
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Attempt the complete 71st and 70th BPSC Prelims papers with official answer keys and detailed explanations, or practise them in 15 ten-question sets.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <Link
                    href="/pyqs/71st-bpsc-prelims-solved"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary hover:underline"
                  >
                    <BookOpenCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    71st BPSC Prelims Solved Paper
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    150 questions · official final answer key · diagrams &amp; explanations
                  </p>
                </div>
                <GraduationCap className="h-5 w-5 shrink-0 text-primary/70" aria-hidden="true" />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-[11px] font-semibold">
                <Link href="/pyqs/71st-bpsc-prelims-solved" className="inline-flex min-h-[44px] items-center gap-1 text-primary hover:underline">
                  Full paper <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
                <Link href="/question-answer/71st-bpsc-prelims/set-1" className="inline-flex min-h-[44px] items-center text-primary underline hover:no-underline">
                  Start Set 1
                </Link>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <Link
                    href="/pyqs/70th-bpsc-prelims-solved"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    <BookOpenCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    70th BPSC Prelims Solved Paper
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    150 questions · structured explanations · Bihar Special notes
                  </p>
                </div>
                <GraduationCap className="h-5 w-5 shrink-0 text-teal-700/70 dark:text-teal-400/70" aria-hidden="true" />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-[11px] font-semibold">
                <Link href="/pyqs/70th-bpsc-prelims-solved" className="inline-flex min-h-[44px] items-center gap-1 text-teal-700 dark:text-teal-400 hover:underline">
                  Full paper <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
                <Link href="/question-answer/70th-bpsc-prelims/set-1" className="inline-flex min-h-[44px] items-center text-teal-700 dark:text-teal-400 underline hover:no-underline">
                  Start Set 1
                </Link>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/bpsc"
              data-track="nav_click"
              data-track-item="bpsc_hub"
              data-track-feature="qna"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>BPSC Preparation Hub</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/question-answer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-xs font-bold text-foreground transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>All 30 BPSC Practice Sets</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Years Grid */}
      {years.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <span>Select Examination Year</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {years.map((y) => {
              if (!y.year) return null
              return (
                <Link
                  key={y.year}
                  href={yearHubPath("en", realExamName, y.year)}
                  className="p-3 rounded-lg border border-border bg-card hover:border-primary/50 text-center space-y-0.5 block transition-colors"
                >
                  <span className="font-bold text-sm text-foreground block">{y.year}</span>
                  <span className="text-[11px] text-muted-foreground block">
                    {y._count.id} MCQs
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Subjects Grid */}
      {subjects.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            <span>Subjects in {realExamName}</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {subjects.map((s) => (
              <div
                key={s.sub}
                className="p-3.5 rounded-lg border border-border bg-card space-y-1"
              >
                <span className="font-semibold text-xs text-foreground block">{s.sub}</span>
                <span className="text-[11px] text-muted-foreground block">
                  {s._count.id} Questions
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Questions List */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary" />
          <span>All Questions</span>
        </h2>
        <div className="space-y-3">
          {questions.map((q) => {
            if (!q.slug || !q.exam) return null
            const url = qaPath("en", q.exam, q.sub, q.slug)
            return (
              <Link
                key={q.id}
                href={url}
                className="p-4 rounded-xl border border-border bg-card hover:border-primary/50 transition-colors block space-y-2 group"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {q.sub}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {q.top}
                  </Badge>
                  {q.year && (
                    <Badge variant="outline" className="text-xs">
                      {q.year}
                    </Badge>
                  )}
                </div>
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-relaxed">
                  {q.q}
                </p>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
