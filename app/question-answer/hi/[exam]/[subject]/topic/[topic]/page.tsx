import { prisma } from "@/lib/prisma"
import { notFound, permanentRedirect } from "next/navigation"
import Link from "next/link"
import {
  unslugify,
  slugify,
  examHubPath,
  subjectHubPath,
  topicHubPath,
  qaPath,
} from "@/lib/modules/content-engine/paths"
import {
  hasReviewedHindiMatch,
  resolveExamBySlug,
  resolveSubjectBySlug,
  resolveTopicBySlug,
} from "@/lib/modules/content-engine/db-service"
import { getHindiSubject } from "@/lib/modules/content-engine/taxonomy"
import { Badge } from "@/components/ui/badge"
import { Metadata } from "next"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl, getBaseUrl } from "@/lib/seo"

export const dynamic = "force-static"
export const revalidate = 3600

export async function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ exam: string; subject: string; topic: string }>
}): Promise<Metadata> {
  const { exam: examSlug, subject: subSlug, topic: topSlug } = await params
  const resolvedExam = await resolveExamBySlug(examSlug, { requireHindi: true })
  const resolvedSubject = resolvedExam
    ? await resolveSubjectBySlug(resolvedExam, subSlug, { requireHindi: true })
    : null
  const resolvedTopic =
    resolvedExam && resolvedSubject
      ? await resolveTopicBySlug(resolvedExam, resolvedSubject, topSlug, { requireHindi: true })
      : null
  const exam = resolvedExam || unslugify(examSlug)
  const topic = resolvedTopic || unslugify(topSlug)
  const isValid = Boolean(resolvedExam && resolvedSubject && resolvedTopic)
  const isReviewed = isValid
    ? await hasReviewedHindiMatch({
        exam: resolvedExam!,
        sub: resolvedSubject!,
        top: resolvedTopic!,
      })
    : false
  const canonical = isValid
    ? canonicalUrl(topicHubPath("hi", resolvedExam!, resolvedSubject!, resolvedTopic!))
    : ""

  return {
    title: `${topic} प्रश्नोत्तरी — ${exam}`,
    description: `${exam} परीक्षा के ${topic} विषय पर आधारित बहुविकल्पीय प्रश्न और हिन्दी समाधान।`,
    ...(isValid && canonical ? { alternates: { canonical } } : {}),
    robots: isReviewed ? "index, follow" : "noindex, follow",
  }
}

export default async function HindiTopicHubPage({
  params,
}: {
  params: Promise<{ exam: string; subject: string; topic: string }>
}) {
  const { exam: examSlug, subject: subSlug, topic: topSlug } = await params
  const resolvedExam = await resolveExamBySlug(examSlug, { requireHindi: true })
  const resolvedSubject = resolvedExam
    ? await resolveSubjectBySlug(resolvedExam, subSlug, { requireHindi: true })
    : null
  const resolvedTopic =
    resolvedExam && resolvedSubject
      ? await resolveTopicBySlug(resolvedExam, resolvedSubject, topSlug, { requireHindi: true })
      : null

  if (!resolvedExam || !resolvedSubject || !resolvedTopic) {
    notFound()
  }

  const canonicalPath = topicHubPath("hi", resolvedExam, resolvedSubject, resolvedTopic)
  if (
    examSlug !== slugify(resolvedExam) ||
    subSlug !== slugify(resolvedSubject) ||
    topSlug !== slugify(resolvedTopic)
  ) {
    permanentRedirect(canonicalPath)
  }

  const questions = await prisma.contentEngineQuestion.findMany({
    where: {
      isPublished: true,
      slug: { not: null },
      exam: { equals: resolvedExam, mode: "insensitive" },
      sub: { equals: resolvedSubject, mode: "insensitive" },
      top: { equals: resolvedTopic, mode: "insensitive" },
      translations: { some: { lang: "hi" } },
    },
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

  const realExam = questions[0].exam || resolvedExam
  const realSubject = questions[0].sub || resolvedSubject
  const realTopic = questions[0].top || resolvedTopic
  const baseUrl = getBaseUrl()
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: "मुख्य पृष्ठ", url: canonicalUrl("/question-answer/hi", baseUrl) || "/question-answer/hi" },
    {
      name: realExam,
      url: canonicalUrl(examHubPath("hi", realExam), baseUrl) || examHubPath("hi", realExam),
    },
    {
      name: getHindiSubject(realSubject),
      url:
        canonicalUrl(subjectHubPath("hi", realExam, realSubject), baseUrl) ||
        subjectHubPath("hi", realExam, realSubject),
    },
    {
      name: realTopic,
      url:
        canonicalUrl(topicHubPath("hi", realExam, realSubject, realTopic), baseUrl) ||
        topicHubPath("hi", realExam, realSubject, realTopic),
    },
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
          <Link href={`/question-answer/hi/${slugify(realExam)}`} className="hover:text-foreground">
            {realExam}
          </Link>{" "}
          &gt;{" "}
          <Link
            href={`/question-answer/hi/${slugify(realExam)}/${slugify(realSubject)}`}
            className="hover:text-foreground"
          >
            {getHindiSubject(realSubject)}
          </Link>{" "}
          &gt; <span className="text-foreground">{realTopic}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-foreground">
          {realTopic} ({realExam})
        </h1>
        <p className="text-sm text-muted-foreground">
          {realExam} परीक्षा के {realTopic} विषय पर आधारित {questions.length} हिन्दी प्रश्नोत्तर।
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
