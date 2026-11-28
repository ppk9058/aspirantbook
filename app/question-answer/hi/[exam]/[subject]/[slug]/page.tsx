import { getPublicQuestionBySlug } from "@/lib/modules/content-engine/db-service"
import { notFound, permanentRedirect } from "next/navigation"
import Link from "next/link"
import { buildSeoModel, SeoQuestionInput } from "@/lib/modules/content-engine/seo-model"
import { slugify, qaPath } from "@/lib/modules/content-engine/paths"
import { getHindiSubject, getHindiTopic } from "@/lib/modules/content-engine/taxonomy"
import { PublicQuestionView } from "@/components/content-engine-public/PublicQuestionView"
import { Metadata } from "next"
import { getBaseUrl } from "@/lib/seo/core"
import { findRelevantSeries } from "@/lib/pyq/series-match"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-static"
export const revalidate = 3600

export async function generateStaticParams() {
  return []
}

const BASE_URL = getBaseUrl()

export async function generateMetadata({
  params,
}: {
  params: Promise<{ exam: string; subject: string; slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const q = await getPublicQuestionBySlug(slug)

  if (!q || !q.slug || !q.isPublished) {
    return { title: "Question Not Found | AspirantBook" }
  }

  const hiTr =
    q.translations?.find((t: any) => t.isReviewed) || q.translations?.[0] || null

  if (!hiTr) {
    // The English question exists but has no Hindi twin yet. Keep the page
    // useful (and out of the index) instead of rendering a 404.
    return {
      title: "यह प्रश्न हिन्दी में उपलब्ध नहीं है | AspirantBook",
      robots: { index: false, follow: true },
    }
  }

  const seoInput: SeoQuestionInput = {
    id: q.id,
    shortId: q.shortId,
    slug: q.slug,
    q: q.q,
    o: q.options as string[],
    a: q.answerIndex,
    exp: q.explanation || "",
    sub: q.sub || undefined,
    top: q.top || undefined,
    exam: q.exam || undefined,
    year: q.year || undefined,
    src: q.sourceTag || undefined,
    isPublished: true,
    hindiTwin: {
      q: hiTr.q,
      o: hiTr.options as string[],
      exp: hiTr.explanation || "",
      top: hiTr.top || undefined,
      // Unreviewed translations render, but stay noindex (see SEO adapter).
      isReviewed: Boolean(hiTr.isReviewed),
    },
  }

  const seo = buildSeoModel(seoInput, "hi", BASE_URL)

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: seo.canonicalUrl,
      languages: {
        en: seo.hreflang.en,
        hi: seo.hreflang.hi,
        "x-default": seo.hreflang["x-default"],
      },
    },
    robots: seo.robots,
  }
}

export default async function HindiQuestionPage({
  params,
}: {
  params: Promise<{ exam: string; subject: string; slug: string }>
}) {
  const { exam: examSlug, subject: subSlug, slug } = await params
  const q = await getPublicQuestionBySlug(slug)

  // The question itself must exist and be published; the Hindi translation is
  // optional (unreviewed rows are shown but kept noindex).
  if (!q || !q.slug || !q.isPublished) {
    notFound()
  }

  // Canonical check
  const canonicalExamSlug = slugify(q.exam || "general")
  const canonicalSubSlug = slugify(q.sub || "uncategorized")

  if (examSlug !== canonicalExamSlug || subSlug !== canonicalSubSlug || slug !== q.slug) {
    permanentRedirect(qaPath("hi", q.exam, q.sub, q.slug))
  }

  const hiTr =
    q.translations?.find((t: any) => t.isReviewed) || q.translations?.[0] || null

  if (!hiTr) {
    const englishUrl = qaPath("en", q.exam, q.sub, q.slug)
    return (
      <div className="container mx-auto max-w-3xl space-y-4 px-4 py-10 sm:py-14">
        <div className="space-y-3 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
            यह प्रश्न अभी हिन्दी में उपलब्ध नहीं है
          </h1>
          <p className="text-sm text-muted-foreground">
            हम इस प्रश्न का हिन्दी अनुवाद तैयार कर रहे हैं। तब तक आप इसे अंग्रेज़ी में पढ़ सकते हैं।
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={englishUrl}
              className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Read in English
            </Link>
            <Link
              href="/question-answer/hi"
              className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-xs font-bold text-foreground transition-colors hover:border-primary/50"
            >
              सभी हिन्दी प्रश्न
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const seoInput: SeoQuestionInput = {
    id: q.id,
    shortId: q.shortId,
    slug: q.slug,
    q: q.q,
    o: q.options as string[],
    a: q.answerIndex,
    exp: q.explanation || "",
    sub: q.sub || undefined,
    top: q.top || undefined,
    exam: q.exam || undefined,
    year: q.year || undefined,
    src: q.sourceTag || undefined,
    isPublished: true,
    hindiTwin: {
      q: hiTr.q,
      o: hiTr.options as string[],
      exp: hiTr.explanation || "",
      top: hiTr.top || undefined,
      isReviewed: Boolean(hiTr.isReviewed),
    },
  }

  const seo = buildSeoModel(seoInput, "hi", BASE_URL)

  const [series, related] = await Promise.all([
    findRelevantSeries(q.exam),
    q.top
      ? prisma.contentEngineQuestion
          .findMany({
            where: {
              isPublished: true,
              id: { not: q.id },
              top: q.top,
              slug: { not: null },
            },
            orderBy: { createdAt: "desc" },
            take: 4,
            select: { id: true, shortId: true, slug: true, q: true, exam: true, sub: true },
          })
          .catch(() => [])
      : Promise.resolve([]),
  ])

  // Use structured solution if approved on the reviewed Hindi translation
  const hiSolution =
    hiTr.solution && typeof hiTr.solution === "object" && (hiTr.solution as any).status === "APPROVED"
      ? hiTr.solution
      : undefined

  const hindiQuestionData = {
    id: q.id,
    shortId: q.shortId,
    slug: q.slug,
    q: hiTr.q,
    options: hiTr.options as string[],
    answer: q.answer,
    answerIndex: q.answerIndex,
    explanation: hiTr.explanation || q.explanation,
    solution: hiSolution,
    sub: getHindiSubject(q.sub || "Uncategorized"),
    top: hiTr.top || getHindiTopic(q.top || "General"),
    exam: q.exam,
    year: q.year,
    sourceTag: q.sourceTag,
    publishedAt: q.publishedAt,
    updatedAt: q.updatedAt,
  }

  const alternateLangUrl = qaPath("en", q.exam, q.sub, q.slug)

  return (
    <PublicQuestionView
      question={hindiQuestionData}
      lang="hi"
      jsonLdScript={seo.jsonLdScriptString}
      breadcrumbs={seo.breadcrumbs}
      alternateLangUrl={alternateLangUrl}
      series={series}
      related={related as any}
    />
  )
}
