import { prisma } from "@/lib/prisma"
import { unstable_cache } from "next/cache"
import { ensureDefaultPyqData, getAllPapers } from "@/lib/pyqs-service"
import { PyqStudentListingClient } from "@/components/pyqs/PyqStudentListingClient"
import { BookOpen, Sparkles, ShieldCheck, FileText, Zap } from "lucide-react"
import { auth } from "@/auth"
import { cookies } from "next/headers"
import { getStudentGoals } from "@/lib/goals/student-goals"
import { applyPyqGoalFilter } from "@/lib/goals/goal-filters"

import { adaptPyqsCatalogSeo } from "@/lib/seo/adapters/pyqs"
import { hasActivePass, isPaperPaid } from "@/lib/pyqs/pyq-access"
import { listPublishedSolvedPapers } from "@/lib/pyqs/solved-metadata"
import type { SolvedPaperEntry } from "@/lib/pyqs/solved-papers"
import { PageHeader } from "@/components/ui/redesign/PageHeader"
import { HubTabsStrip } from "@/components/ui/redesign/HubTabsStrip"
import { FeaturedClustersStrip } from "@/components/seo/FeaturedClustersStrip"

export const dynamic = "force-dynamic"

export const metadata = adaptPyqsCatalogSeo().metadata

async function fetchPyqCatalog(sortedGoalsStr: string) {
  const goalIds = sortedGoalsStr ? sortedGoalsStr.split(",").filter(Boolean) : []
  await ensureDefaultPyqData()

  const [categories, papers] = await Promise.all([
    prisma.pyqCategory.findMany({
      where: { isPublished: true },
      orderBy: { order: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        badgeColor: true,
        _count: { select: { papers: true } },
      },
    }),
    getAllPapers({ includeAllStatuses: false }), // PUBLISHED only
  ])

  const filteredPapers = goalIds.length > 0 ? applyPyqGoalFilter(papers, goalIds) : papers
  const filteredCategories = goalIds.length > 0
    ? categories.filter((cat) => {
        const text = `${cat.name} ${cat.slug}`.toLowerCase()
        return goalIds.some((gid) => {
          const norm = gid.toLowerCase()
          if (norm === "upsc") return text.includes("upsc") && !text.includes("bpsc") && !text.includes("bihar")
          if (norm === "bpsc") return text.includes("bpsc") || text.includes("bihar")
          if (norm === "ssc") return text.includes("ssc") || text.includes("cgl")
          return text.includes(norm)
        })
      })
    : categories

  return {
    papers: filteredPapers,
    categories: filteredCategories,
  }
}

const getCachedPyqCatalog = unstable_cache(
  fetchPyqCatalog,
  ["pyqs-catalog-v1"],
  { revalidate: 60, tags: ["pyqs"] }
)

const getPyqCatalog =
  process.env.APP_ENV === "test" ? fetchPyqCatalog : getCachedPyqCatalog

export default async function PreviousYearQuestionsPage() {
  const session = await auth()
  const cookieStore = await cookies()
  const cookieGoal = cookieStore.get("trillion_selected_goal")?.value || null
  const { goalIds } = await getStudentGoals(session?.user?.id, cookieGoal)
  const sortedGoalsStr = [...goalIds].sort().join(",")

  const [{ papers: filteredPapers, categories: filteredCategories }, publishedSolved] =
    await Promise.all([getPyqCatalog(sortedGoalsStr), listPublishedSolvedPapers()])

  const solvedEntries: SolvedPaperEntry[] = publishedSolved.map((sp) => ({
    slug: sp.slug,
    examSlug: sp.exam.toLowerCase(),
    examName: sp.exam.toUpperCase(),
    year: sp.year,
    stage: sp.stage.toUpperCase(),
    title: sp.title,
    shortTitle: sp.shortTitle,
    description:
      sp.description ||
      `${sp.title} — ${sp.questionCount} questions with interactive MCQs & detailed solutions.`,
    href: `/pyqs/${sp.slug}`,
    answerKeyHref: `/pyqs/${sp.slug}#quick-revision-key`,
    pdfDownloadUrl: `/api/pyqs/solved/${sp.slug}/pdf`,
    questionCount: sp.questionCount,
    badgeLabel: `${sp.shortTitle} · Solved`,
    isFree: true,
    answerKeyStatus: sp.answerKeyStatus,
  }))

  const user = session?.user
  const isAdmin = user?.role === "ADMIN"
  const passActive = user?.id ? await hasActivePass(user.id) : false
  const userUnlocks = user?.id && filteredPapers.some((p: any) => isPaperPaid(p.accessType))
    ? new Set(
        (
          await prisma.pyqUnlock.findMany({
            where: {
              userId: user.id,
              paperId: { in: filteredPapers.map((p: any) => p.id) },
            },
            select: { paperId: true },
          })
        ).map((u) => u.paperId)
      )
    : new Set<string>()

  const sanitizedPapers = filteredPapers.map((paper: any) => {
    const isOwner = Boolean(user && user.role === "TEACHER" && paper.creatorId === user.id)
    const isPrivileged = isAdmin || isOwner
    const isPaid = isPaperPaid(paper.accessType)
    const canAccess = !isPaid || isPrivileged || passActive || userUnlocks.has(paper.id)

    return {
      ...paper,
      canAccess,
      // Strip raw storage URLs for non-privileged viewers to prevent payload leaks
      paperPdfUrl: isPrivileged ? paper.paperPdfUrl : "",
      solutionPdfUrl: isPrivileged ? paper.solutionPdfUrl : null,
    }
  })

  return (
    <div className="space-y-2 sm:space-y-4 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-5">
      <PageHeader
        variant="hero"
        title="Previous Year Question Papers"
        subtitle="Access verified past exam papers with official answer keys, step-by-step solutions, and computer-based test (CBT) practice mode."
        eyebrow={
          <>
            <Sparkles className="w-3.5 h-3.5 text-teal-200" aria-hidden="true" />
            <span>Official Question Papers &amp; CBT Simulations</span>
          </>
        }
        trustRow={
          <>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 border border-white/15 px-2 py-0.5 whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
              100% Authentic Papers
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 border border-white/15 px-2 py-0.5 whitespace-nowrap">
              <FileText className="w-3.5 h-3.5 text-teal-200 shrink-0" aria-hidden="true" />
              Detailed Solutions
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 border border-white/15 px-2 py-0.5 whitespace-nowrap">
              <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              CBT Practice Ready
            </span>
          </>
        }
        aside={
          <div className="rounded-2xl bg-white/10 border border-white/15 p-4 backdrop-blur-xs space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-teal-100 uppercase tracking-wider">
              <span>Catalogue Highlights</span>
              <BookOpen className="w-4 h-4 text-teal-200" aria-hidden="true" />
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/10">
                <span className="text-slate-100">Exam Categories</span>
                <span className="font-bold text-white">
                  {filteredCategories.length > 0 ? filteredCategories.length : "All Exams"}
                </span>
              </div>
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/10">
                <span className="text-slate-100">Total Papers</span>
                <span className="font-bold text-white">
                  {filteredPapers.length > 0 ? filteredPapers.length : "Updated regularly"}
                </span>
              </div>
            </div>
          </div>
        }
      />

      <HubTabsStrip />

      {/* Main Student Listing Client */}
      <PyqStudentListingClient
        initialPapers={sanitizedPapers as any}
        categories={filteredCategories as any}
        solvedPapers={solvedEntries}
        isAuthenticated={Boolean(user)}
        hasActivePass={passActive}
      />

      <FeaturedClustersStrip
        heading="Explore Related BPSC, UPSC & AI Engineering Clusters"
        subheading="Pair your previous year paper practice with our interactive notes, solved BPSC archive, and the UPSC Elimination Tool."
        className="px-0 sm:px-0 lg:px-0"
      />
    </div>
  )
}
