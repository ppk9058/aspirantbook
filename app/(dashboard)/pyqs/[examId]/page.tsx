import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import {
  SeoJsonLd,
  buildBreadcrumbListJsonLd,
  buildLearningResourceJsonLd,
  canonicalUrl,
  getBaseUrl,
} from "@/lib/seo"
import { ensureDefaultPyqData, getAllPapers } from "@/lib/pyqs-service"
import { PyqStudentListingClient } from "@/components/pyqs/PyqStudentListingClient"
import { SolvedPaperCompact } from "@/components/pyqs/solved/SolvedPaperCompact"
import { ExamSolvedPapersTable } from "@/components/pyqs/solved/ExamSolvedPapersTable"
import { BrowseBySubjectGrid } from "@/components/pyqs/solved/BrowseBySubjectGrid"
import BpscProgrammaticHubSection from "@/components/pyqs/BpscProgrammaticHubSection"
import { getExamSolvedIndex, PYQS_BROWSE_BY_SUBJECT_ENABLED } from "@/lib/pyqs/subject-index"
import { findSolvedPaperMeta, isPaperHindiEnabled, listPublishedSolvedPapers } from "@/lib/pyqs/solved-metadata"
import { loadSolvedPaperForRender } from "@/lib/pyqs/solved-paper-loader"
import { findMatchingSolvedPaper, SOLVED_PAPERS_REGISTRY, type SolvedPaperEntry } from "@/lib/pyqs/solved-papers"
import Link from "next/link"
import { ArrowLeft, BookOpen, AlertCircle, Sparkles, Layers } from "lucide-react"
import { isPaperPaid } from "@/lib/pyqs/pyq-access"

import { Metadata } from "next"
import { adaptPyqCategorySeo, buildPyqCategoryDescription } from "@/lib/seo/adapters/pyqs"

export const revalidate = 3600
export const dynamicParams = true

function solvedPageOgTitle(slug: string, title: string, shortTitle?: string): string {
  if (slug === "70th-bpsc-prelims-solved") {
    return "70th BPSC Prelims — Answers & Detailed Solutions"
  }
  if (slug === "71st-bpsc-prelims-solved") {
    return "71st BPSC Prelims — Answers & Detailed Solutions"
  }
  if (/answers?\s*(?:&|and)\s*solutions?/i.test(title)) {
    return title
  }
  return `${shortTitle || title} — Answers & Detailed Solutions`
}

function toSolvedPaperEntry(sp: Awaited<ReturnType<typeof listPublishedSolvedPapers>>[number]): SolvedPaperEntry {
  return {
    slug: sp.slug,
    examSlug: sp.exam.toLowerCase(),
    examName: sp.exam.toUpperCase(),
    year: sp.year,
    stage: sp.stage.toUpperCase(),
    title: sp.title,
    shortTitle: sp.shortTitle,
    description:
      sp.description ||
      `${sp.title} — ${sp.questionCount} questions with answers and detailed solutions.`,
    href: `/pyqs/${sp.slug}`,
    answerKeyHref: `/pyqs/${sp.slug}#quick-revision-key`,
    pdfDownloadUrl: `/api/pyqs/solved/${sp.slug}/pdf`,
    questionCount: sp.questionCount,
    badgeLabel: `${sp.shortTitle} · Solved`,
    isFree: true,
    answerKeyStatus: sp.answerKeyStatus,
  }
}

export async function generateStaticParams() {
  const papers = await listPublishedSolvedPapers()
  return papers.map((p) => ({ examId: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ examId: string }>
}): Promise<Metadata> {
  const { examId } = await params
  const solvedMeta = await findSolvedPaperMeta(examId)
  if (solvedMeta) {
    if (solvedMeta.status !== "PUBLISHED") {
      return { title: "Paper Not Found", robots: { index: false, follow: false } }
    }
    const baseUrl = getBaseUrl()
    const enUrl = canonicalUrl(`/pyqs/${solvedMeta.slug}`, baseUrl) || `/pyqs/${solvedMeta.slug}`
    const hiEnabled = isPaperHindiEnabled(solvedMeta)
    const ogTitle = solvedPageOgTitle(solvedMeta.slug, solvedMeta.title, solvedMeta.shortTitle)
    const desc = solvedMeta.description || `${solvedMeta.title} with answers and detailed explanations.`
    const ogImage = `${baseUrl || "https://aspirantbook.com"}/api/og?title=${encodeURIComponent(solvedMeta.shortTitle)}`
    return {
      title: ogTitle,
      description: desc,
      robots: "index, follow",
      alternates: {
        canonical: enUrl,
        ...(hiEnabled
          ? {
              languages: {
                en: enUrl,
                hi: canonicalUrl(`/pyqs/${solvedMeta.slug}/hi`, baseUrl) || `/pyqs/${solvedMeta.slug}/hi`,
                "x-default": enUrl,
              },
            }
          : {}),
      },
      openGraph: {
        title: ogTitle,
        description: desc,
        url: enUrl,
        type: "article",
        images: [{ url: ogImage, width: 1200, height: 630, alt: ogTitle }],
      },
      twitter: {
        card: "summary_large_image",
        title: ogTitle,
        description: desc,
        images: [ogImage],
      },
    }
  }

  const category = await prisma.pyqCategory.findFirst({
    where: {
      OR: [
        { slug: examId.toLowerCase() },
        { id: examId },
        { name: { equals: examId, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, slug: true, description: true, isPublished: true },
  })

  if (!category) {
    return {
      title: "Exam Category Not Found",
    }
  }

  const [publishedPapers, publishedSolved] = await Promise.all([
    prisma.pyqPaper.findMany({
      where: { categoryId: category.id, status: "PUBLISHED" },
      select: { year: true },
    }),
    listPublishedSolvedPapers(category.slug),
  ])
  const description = buildPyqCategoryDescription(
    category,
    publishedPapers,
    publishedSolved.length
  )

  return adaptPyqCategorySeo({ ...category, description }).metadata
}

export default async function ExamCategoryDetailPage({
  params,
}: {
  params: Promise<{ examId: string }>
}) {
  const { examId } = await params

  // 1. Unified ISR route for solved PYQ papers (no auth(), cookies(), or headers()).
  const solvedMeta = await findSolvedPaperMeta(examId)
  if (solvedMeta) {
    if (solvedMeta.status !== "PUBLISHED") {
      notFound()
    }
    const paper = await loadSolvedPaperForRender({
      slug: solvedMeta.slug,
      lang: "en",
      r2Key: solvedMeta.r2Key,
      r2KeyHi: solvedMeta.r2KeyHi,
    })
    if (!paper || paper.questions.length === 0) {
      throw new Error(`Solved paper payload unavailable for "${solvedMeta.slug}" (refusing to cache empty page).`)
    }
    const regEntry = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === solvedMeta.slug)
    const baseUrl = getBaseUrl()
    const enUrl = canonicalUrl(`/pyqs/${solvedMeta.slug}`, baseUrl) || `/pyqs/${solvedMeta.slug}`
    const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
      { name: "Home", url: canonicalUrl("/", baseUrl) || "/" },
      { name: "PYQs", url: canonicalUrl("/pyqs", baseUrl) || "/pyqs" },
      { name: solvedMeta.shortTitle, url: enUrl },
    ])
    const learningResourceJsonLd = buildLearningResourceJsonLd({
      name: solvedMeta.title,
      description: solvedMeta.description || `${solvedMeta.title} with answers and detailed explanations.`,
      url: enUrl,
      isAccessibleForFree: true,
    })
    const solvedEntry = toSolvedPaperEntry(solvedMeta)
    let officialPaper: { url: string; title: string } | null = null
    try {
      const candidatePapers = await prisma.pyqPaper.findMany({
        where: {
          status: "PUBLISHED",
          category: { slug: solvedMeta.exam.toLowerCase() },
        },
        select: {
          title: true,
          slug: true,
          year: true,
          stage: true,
          category: { select: { name: true, slug: true } },
        },
      })
      const matched = candidatePapers.find((p) => findMatchingSolvedPaper(p, [solvedEntry]))
      if (matched?.category?.slug && matched.slug) {
        officialPaper = {
          url: `/pyqs/${matched.category.slug}/${matched.slug}`,
          title: matched.title,
        }
      }
    } catch (err) {
      console.warn(`[solved-paper] Could not look up official paper for "${solvedMeta.slug}":`, err)
    }

    return (
      <>
        <SeoJsonLd schemas={[breadcrumbJsonLd, learningResourceJsonLd]} />
        <SolvedPaperCompact
          paper={paper}
          hindiAvailable={isPaperHindiEnabled(solvedMeta)}
          pdfDownloadUrl={regEntry?.pdfDownloadUrl || `/api/pyqs/solved/${solvedMeta.slug}/pdf`}
          officialPaperUrl={officialPaper?.url}
          officialPaperTitle={officialPaper?.title}
        />
      </>
    )
  }

  // 2. Otherwise fall through to exam category listing (existing URLs unchanged).
  await ensureDefaultPyqData()

  // Find category by slug or id
  const category = await prisma.pyqCategory.findFirst({
    where: {
      OR: [
        { slug: examId.toLowerCase() },
        { id: examId },
        { name: { equals: examId, mode: "insensitive" } },
      ],
    },
    include: {
      subExams: {
        where: { isPublished: true },
        orderBy: { order: "asc" },
      },
    },
  })

  if (!category) {
    notFound()
  }

  // Fetch real published papers, published solved papers, and subject index for this category.
  // If one paper fails to load, getExamSolvedIndex fails loud (never caches a partial index);
  // catch it only here so /pyqs/[examId] still returns 200 with the existing listing while
  // hiding the table & subject grid. Subject/topic pages continue to fail loud.
  const [papers, publishedSolved, solvedIndex] = await Promise.all([
    getAllPapers({
      categoryId: category.id,
      includeAllStatuses: false,
    }),
    listPublishedSolvedPapers(category.slug),
    PYQS_BROWSE_BY_SUBJECT_ENABLED
      ? getExamSolvedIndex(category.slug).catch((err) => {
          console.error(
            `[pyqs/exam] Failed to build solved subject index for "${category.slug}"; hiding table & subject grid:`,
            err
          )
          return null
        })
      : Promise.resolve(null),
  ])
  const solvedEntries: SolvedPaperEntry[] = publishedSolved.map(toSolvedPaperEntry)
  const heroDescription = buildPyqCategoryDescription(
    category,
    papers,
    publishedSolved.length
  )
  // Only advertise sub-exams that actually have at least one published paper.
  const visibleSubExams = category.subExams.filter((sub) =>
    papers.some(
      (paper: any) =>
        paper.subExamId === sub.id || paper.subExam?.slug === sub.slug
    )
  )

  // Never call auth()/cookies()/headers() in this ISR route:
  // Raw storage URLs are always stripped from the public cached payload; actual
  // file access is enforced server-side in /api/pyqs/file/[paperId].
  const sanitizedPapers = papers.map((paper: any) => {
    const isPaid = isPaperPaid(paper.accessType)
    return {
      ...paper,
      canAccess: !isPaid,
      paperPdfUrl: "",
      solutionPdfUrl: null,
    }
  })

  const seo = adaptPyqCategorySeo({ ...category, description: heroDescription })
  const isBpsc = category.slug.toLowerCase() === "bpsc"
  const baseSchemas = Array.isArray(seo.jsonLd) ? seo.jsonLd : seo.jsonLd ? [seo.jsonLd] : []
  const bpscFaqSchema = isBpsc
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Where can I download BPSC Prelims PYQs (1992–2026) with solutions in Hindi & English?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "AspirantBook provides BPSC Prelims previous year question papers from 1992 to 2026 including 68th, 69th, 70th, and 71st BPSC Prelims solved papers with bilingual explanations.",
            },
          },
          {
            "@type": "Question",
            name: "Are BPSC PYQs available topic-wise and year-wise?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes, you can practice BPSC PYQs year-wise as full official papers or filter by subject and exam stage including Bihar Special, History, Polity, Geography, Economy, and Science.",
            },
          },
          {
            "@type": "Question",
            name: "Is the 71st BPSC Prelims solved question paper free to practice?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes, AspirantBook hosts free solved BPSC Prelims question papers online with answer keys, detailed bilingual solutions, and exam-mode practice.",
            },
          },
        ],
      }
    : null
  const schemas = bpscFaqSchema ? [...baseSchemas, bpscFaqSchema] : baseSchemas

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <SeoJsonLd schemas={schemas} />
      {/* Navigation Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
        <Link href="/pyqs" className="hover:text-primary transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1.5 py-0.5">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All PYQs</span>
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-foreground font-semibold px-1 py-0.5 rounded-md bg-muted/60">{category.name}</span>
      </nav>

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 dark:from-slate-950 dark:via-blue-950 dark:to-slate-900 p-6 sm:p-8 lg:p-10 text-white border border-blue-900/40 shadow-xl">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/25 text-blue-200 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              {category.name} Official Past Papers
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {category.slug.toLowerCase() === "bpsc"
                ? "BPSC Previous Year Question Papers (Topic & Year-Wise)"
                : category.fullName || `${category.name} Previous Year Papers`}
            </h1>
            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed max-w-2xl font-normal">
              {heroDescription}
            </p>
          </div>

          <div className="hidden lg:flex lg:col-span-4 justify-end">
            <div className="w-full max-w-xs rounded-2xl bg-white/10 border border-white/15 p-5 backdrop-blur-md shadow-lg space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-blue-200 uppercase tracking-wider">
                <span>Category Overview</span>
                <BookOpen className="w-4 h-4 text-blue-300" />
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/10 text-xs">
                <span className="text-blue-100">Papers Available</span>
                <span className="font-bold text-white">{papers.length}</span>
              </div>
              {visibleSubExams.length > 0 && (
                <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/10 text-xs">
                  <span className="text-blue-100">Sub-Exams</span>
                  <span className="font-bold text-white">{visibleSubExams.length}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="absolute right-6 -bottom-6 opacity-5 pointer-events-none hidden md:block">
          <BookOpen className="w-72 h-72 text-white" />
        </div>
      </div>

      {/* Sub-Exams Tabs (only when published papers exist for them) */}
      {visibleSubExams.length > 0 && (
        <div className="bg-card border border-border text-card-foreground rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground uppercase tracking-wider">
            <Layers className="w-4 h-4 text-primary" />
            <span>Available Sub-Exams &amp; Streams</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {visibleSubExams.map((sub) => (
              <span
                key={sub.id}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-muted border border-border/80 text-foreground hover:border-primary/40 transition-colors"
              >
                {sub.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Year-wise Solved Papers Table (A) and Browse by Subject Grid (B) */}
      {PYQS_BROWSE_BY_SUBJECT_ENABLED && solvedIndex && solvedIndex.papers.length > 0 && (
        <div className="space-y-8">
          <ExamSolvedPapersTable
            examName={solvedIndex.examName}
            papers={solvedIndex.papers}
          />
          <BrowseBySubjectGrid
            examSlug={solvedIndex.examSlug}
            examName={solvedIndex.examName}
            totalQuestions={solvedIndex.totalQuestions}
            subjects={solvedIndex.subjects}
          />
        </div>
      )}

      {/* Main Student Listing Client */}
      <PyqStudentListingClient
        initialPapers={sanitizedPapers as any}
        categories={[{ id: category.id, name: category.name, slug: category.slug, badgeColor: category.badgeColor }]}
        isAuthenticated={false}
        hasActivePass={false}
        resolveAuthClientSide
        solvedPapers={solvedEntries}
      />
      {isBpsc && <BpscProgrammaticHubSection lang="en" />}
      {isBpsc && (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-bold text-foreground">Frequently Asked Questions — BPSC Prelims PYQs</h2>
          <div className="space-y-2">
            <details className="rounded-xl border border-border bg-background p-3.5">
              <summary className="cursor-pointer font-semibold text-sm text-foreground">
                Where can I download BPSC Prelims PYQs (1992–2026) with solutions in Hindi &amp; English?
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">
                AspirantBook provides BPSC Prelims previous year question papers from 1992 to 2026 including{" "}
                <Link href={canonicalUrl("/pyqs/71st-bpsc-prelims-solved")} className="text-primary underline">71st</Link>,{" "}
                <Link href={canonicalUrl("/pyqs/70th-bpsc-prelims-solved")} className="text-primary underline">70th</Link>,{" "}
                <Link href={canonicalUrl("/pyqs/69th-bpsc-prelims-solved")} className="text-primary underline">69th</Link>, and{" "}
                <Link href={canonicalUrl("/pyqs/68th-bpsc-prelims-solved")} className="text-primary underline">68th BPSC Prelims</Link>{" "}
                solved papers with bilingual explanations.
              </p>
            </details>
            <details className="rounded-xl border border-border bg-background p-3.5">
              <summary className="cursor-pointer font-semibold text-sm text-foreground">
                Are BPSC PYQs available topic-wise and year-wise?
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">
                Yes, you can practice BPSC PYQs year-wise as full official papers or filter by subject and exam stage including Bihar Special, History, Polity, Geography, Economy, and Science.
              </p>
            </details>
            <details className="rounded-xl border border-border bg-background p-3.5">
              <summary className="cursor-pointer font-semibold text-sm text-foreground">
                Is the 71st BPSC Prelims solved question paper free to practice?
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">
                Yes, AspirantBook hosts free solved BPSC Prelims question papers online with answer keys, detailed bilingual solutions, and exam-mode practice.
              </p>
            </details>
          </div>
        </section>
      )}
    </div>
  )
}
