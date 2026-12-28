import { prisma } from "@/lib/prisma"
import { notFound, permanentRedirect } from "next/navigation"
import Link from "next/link"
import {
  unslugify,
  slugify,
  examHubPath,
  yearHubPath,
  subjectHubPath,
  qaPath,
} from "@/lib/modules/content-engine/paths"
import {
  hasReviewedHindiMatch,
  resolveExamBySlug,
  resolveSubjectBySlug,
} from "@/lib/modules/content-engine/db-service"
import { getHindiSubject } from "@/lib/modules/content-engine/taxonomy"
import { Badge } from "@/components/ui/badge"
import { Metadata } from "next"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl, getBaseUrl } from "@/lib/seo"

export const dynamic = "force-static"
export const revalidate = 3600

export async function generateStaticParams() {
  try {
    const pairs = await prisma.contentEngineQuestion.findMany({
      where: {
        isPublished: true,
        exam: { not: null },
        sub: { not: null },
        translations: { some: { lang: "hi" } },
      },
      select: { exam: true, sub: true },
      distinct: ["exam", "sub"],
      take: 20,
    })
    return pairs.map((p) => ({
      exam: slugify(p.exam!),
      subject: slugify(p.sub!),
    }))
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ exam: string; subject: string }>
}): Promise<Metadata> {
  const { exam: examSlug, subject: yearOrSubject } = await params
  const resolvedExam = await resolveExamBySlug(examSlug, { requireHindi: true })
  const examName = resolvedExam || unslugify(examSlug)
  const isYear = /^(19[89]\d|20[0-3]\d)$/.test(yearOrSubject)
  const resolvedSubject =
    !isYear && resolvedExam
      ? await resolveSubjectBySlug(resolvedExam, yearOrSubject, { requireHindi: true })
      : null
  const label = isYear ? yearOrSubject : resolvedSubject || unslugify(yearOrSubject)
  const isValid = Boolean(resolvedExam && (isYear || resolvedSubject))
  const isReviewed = isValid
    ? await hasReviewedHindiMatch({
        exam: resolvedExam!,
        ...(isYear ? { year: yearOrSubject } : { sub: resolvedSubject! }),
      })
    : false
  const canonicalPath = isValid
    ? isYear
      ? yearHubPath("hi", resolvedExam!, yearOrSubject)
      : subjectHubPath("hi", resolvedExam!, resolvedSubject!)
    : ""
  const canonical = canonicalPath ? canonicalUrl(canonicalPath) : ""

  return {
    title: `${examName} ${label} प्रश्नोत्तर (हिन्दी)`,
    description: `${examName} परीक्षा के ${label} विषय पर आधारित पिछले वर्षों के प्रश्न और हिन्दी समाधान।`,
    ...(isValid && canonical ? { alternates: { canonical } } : {}),
    robots: isReviewed ? "index, follow" : "noindex, follow",
  }
}

export default async function HindiExamYearOrSubjectPage({
  params,
}: {
  params: Promise<{ exam: string; subject: string }>
}) {
  const { exam: examSlug, subject: yearOrSubject } = await params
  const resolvedExam = await resolveExamBySlug(examSlug, { requireHindi: true })
  if (!resolvedExam) {
    notFound()
  }

  const isYear = /^(19[89]\d|20[0-3]\d)$/.test(yearOrSubject)
  const resolvedSubject = isYear
    ? null
    : await resolveSubjectBySlug(resolvedExam, yearOrSubject, { requireHindi: true })

  if (!isYear && !resolvedSubject) {
    notFound()
  }

  const canonicalPath = isYear
    ? yearHubPath("hi", resolvedExam, yearOrSubject)
    : subjectHubPath("hi", resolvedExam, resolvedSubject!)
  if (
    examSlug !== slugify(resolvedExam) ||
    (!isYear && yearOrSubject !== slugify(resolvedSubject!))
  ) {
    permanentRedirect(canonicalPath)
  }

  const whereClause: any = {
    isPublished: true,
    slug: { not: null },
    exam: { equals: resolvedExam, mode: "insensitive" },
    translations: { some: { lang: "hi" } },
  }

  if (isYear) {
    whereClause.year = yearOrSubject
  } else {
    whereClause.sub = { equals: resolvedSubject!, mode: "insensitive" }
  }

  const questions = await prisma.contentEngineQuestion.findMany({
    where: whereClause,
    take: 50,
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      shortId: true,
      slug: true,
      q: true,
      sub: true,
      top: true,
      exam: true,
      year: true,
      translations: {
        where: { lang: "hi" },
        select: { q: true, top: true, isReviewed: true },
      },
    },
  })

  if (questions.length === 0) {
    notFound()
  }

  const realExamName = questions[0].exam || resolvedExam
  const titleLabel = isYear ? `${yearOrSubject}` : getHindiSubject(questions[0].sub || "Uncategorized")
  const baseUrl = getBaseUrl()
  const finalPath = isYear
    ? yearHubPath("hi", realExamName, yearOrSubject)
    : subjectHubPath("hi", realExamName, questions[0].sub || resolvedSubject!)
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: "मुख्य पृष्ठ", url: canonicalUrl("/question-answer/hi", baseUrl) || "/question-answer/hi" },
    {
      name: realExamName,
      url: canonicalUrl(examHubPath("hi", realExamName), baseUrl) || examHubPath("hi", realExamName),
    },
    { name: titleLabel, url: canonicalUrl(finalPath, baseUrl) || finalPath },
  ])

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl space-y-8">
      <SeoJsonLd schemas={[breadcrumbJsonLd]} />
      <div className="space-y-2">
        <div className="text-xs text-muted-foreground">
          <Link href="/question-answer/hi" className="hover:text-foreground">
            मुख्य पृष्ठ
          </Link>{" "}
          &gt;{" "}
          <Link href={examHubPath("hi", realExamName)} className="hover:text-foreground">
            {realExamName}
          </Link>{" "}
          &gt; <span className="text-foreground">{titleLabel}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-foreground">
          {realExamName}: {titleLabel} प्रश्नोत्तर
        </h1>
        <p className="text-sm text-muted-foreground">
          मानव-समीक्षित हिन्दी प्रश्नोत्तर और प्रामाणिक उत्तर कुंजी।
        </p>
      </div>

      <div className="space-y-3">
        {questions.map((q) => {
          if (!q.slug || !q.exam) return null
          const hiTr = q.translations.find((t: any) => t.isReviewed) || q.translations[0]
          if (!hiTr) return null
          const url = qaPath("hi", q.exam, q.sub, q.slug)

          return (
            <Link
              key={q.id}
              href={url}
              className="p-4 rounded-xl border border-border bg-card hover:border-primary/50 transition-colors block space-y-2 group"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {getHindiSubject(q.sub || "Uncategorized")}
                </Badge>
                {hiTr.top && (
                  <Badge variant="outline" className="text-xs">
                    {hiTr.top}
                  </Badge>
                )}
                {q.year && (
                  <Badge variant="outline" className="text-xs">
                    {q.year}
                  </Badge>
                )}
              </div>
              <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-relaxed">
                {hiTr.q}
              </p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
