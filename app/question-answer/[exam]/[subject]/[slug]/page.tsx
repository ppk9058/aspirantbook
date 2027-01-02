import Link from "next/link"
import { getPublicQuestionBySlug } from "@/lib/modules/content-engine/db-service"
import { notFound, permanentRedirect } from "next/navigation"
import { buildSeoModel, SeoQuestionInput } from "@/lib/modules/content-engine/seo-model"
import { slugify, qaPath } from "@/lib/modules/content-engine/paths"
import { PublicQuestionView } from "@/components/content-engine-public/PublicQuestionView"
import { Metadata } from "next"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl, getBaseUrl } from "@/lib/seo"
import { findRelevantSeries } from "@/lib/pyq/series-match"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-static"
export const revalidate = 3600

export async function generateStaticParams() {
  // No static params are pre-rendered: question pages are resolved on demand
  // from the slug (B-016: the previous dummy getPublicQuestionBySlug("") call
  // ran an empty DB query on every build/request).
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
    return { title: "Question Not Found" }
  }

  const hiTr = q.translations?.find((t: any) => t.isReviewed)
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
    hindiTwin: hiTr
      ? {
          q: hiTr.q,
          o: hiTr.options as string[],
          exp: hiTr.explanation || "",
          top: hiTr.top || undefined,
          isReviewed: true,
        }
      : null,
  }

  const seo = buildSeoModel(seoInput, "en", BASE_URL)

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: seo.canonicalUrl,
      languages: {
        en: seo.hreflang.en,
        ...(seo.hreflang.hi ? { hi: seo.hreflang.hi } : {}),
        "x-default": seo.hreflang["x-default"],
      },
    },
    robots: seo.robots,
  }
}

export default async function PublicQuestionPage({
  params,
}: {
  params: Promise<{ exam: string; subject: string; slug: string }>
}) {
  const { exam: examSlug, subject: subSlug, slug } = await params
  const q = await getPublicQuestionBySlug(slug)

  if (!q || !q.slug || !q.isPublished) {
    notFound()
  }

  // Canonical check: redirect 301 if exam or subject slug does not match canonical
  const canonicalExamSlug = slugify(q.exam || "general")
  const canonicalSubSlug = slugify(q.sub || "uncategorized")

  if (examSlug !== canonicalExamSlug || subSlug !== canonicalSubSlug || slug !== q.slug) {
    permanentRedirect(qaPath("en", q.exam, q.sub, q.slug))
  }

  const hiTr = q.translations?.find((t: any) => t.isReviewed)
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
    hindiTwin: hiTr
      ? {
          q: hiTr.q,
          o: hiTr.options as string[],
          exp: hiTr.explanation || "",
          top: hiTr.top || undefined,
          isReviewed: true,
        }
      : null,
  }

  const seo = buildSeoModel(seoInput, "en", BASE_URL)

  const [series, relatedPrimary] = await Promise.all([
    findRelevantSeries(q.exam),
    prisma.contentEngineQuestion
      .findMany({
        where: {
          isPublished: true,
          id: { not: q.id },
          slug: { not: null },
          ...(q.exam ? { exam: q.exam } : {}),
          ...(q.sub ? { sub: q.sub } : {}),
        },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: { id: true, shortId: true, slug: true, q: true, exam: true, sub: true },
      })
      .catch(() => []),
  ])

  let related = relatedPrimary
  if (related.length < 5 && (q.sub || q.top)) {
    const existingIds = new Set([q.id, ...related.map((r) => r.id)])
    const fallback = await prisma.contentEngineQuestion
      .findMany({
        where: {
          isPublished: true,
          id: { notIn: Array.from(existingIds) },
          slug: { not: null },
          OR: [
            ...(q.sub ? [{ sub: q.sub }] : []),
            ...(q.top ? [{ top: q.top }] : []),
          ],
        },
        orderBy: { createdAt: "desc" },
        take: 6 - related.length,
        select: { id: true, shortId: true, slug: true, q: true, exam: true, sub: true },
      })
      .catch(() => [])
    related = [...related, ...fallback]
  }

  const questionData = {
    id: q.id,
    shortId: q.shortId,
    slug: q.slug,
    q: q.q,
    options: q.options as string[],
    answer: q.answer,
    answerIndex: q.answerIndex,
    explanation: q.explanation,
    solution: q.solution,
    sub: q.sub || "Uncategorized",
    top: q.top || "General",
    exam: q.exam,
    year: q.year,
    sourceTag: q.sourceTag,
    publishedAt: q.publishedAt,
    updatedAt: q.updatedAt,
  }

  const alternateLangUrl = hiTr
    ? qaPath("hi", q.exam, q.sub, q.slug)
    : undefined

  const qaPageJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "QAPage",
      mainEntity: {
        "@type": "Question",
        name: q.q,
        text: q.q,
        answerCount: 1,
        acceptedAnswer: {
          "@type": "Answer",
          text:
            (Array.isArray(q.options) && typeof q.answerIndex === "number"
              ? `${String(q.options[q.answerIndex] || "")}${q.explanation ? ` — ${q.explanation}` : ""}`
              : q.explanation || q.answer || ""),
          url: seo.canonicalUrl,
        },
      },
    },
    ...(Array.isArray(seo.breadcrumbs) && seo.breadcrumbs.length > 0
      ? [buildBreadcrumbListJsonLd(seo.breadcrumbs)]
      : []),
  ]

  return (
    <>
      <SeoJsonLd schemas={qaPageJsonLd} />
      <PublicQuestionView
        question={questionData}
        lang="en"
        jsonLdScript={seo.jsonLdScriptString}
        breadcrumbs={seo.breadcrumbs}
        alternateLangUrl={alternateLangUrl}
        series={series}
        related={related as any}
      />
      <aside className="max-w-4xl mx-auto px-4 sm:px-6 pb-10">
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-foreground">
            Continue Preparing on AspirantBook
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link
              href={canonicalUrl("/pyqs/bpsc")}
              className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              BPSC Prelims PYQs Hub →
            </Link>
            <Link
              href={canonicalUrl("/test-series/72nd-bpsc-prelims")}
              className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              72nd BPSC Free Mock →
            </Link>
            <Link
              href={canonicalUrl("/test-series/upsc-prelims-2027")}
              className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              UPSC Prelims 2027 Test Series →
            </Link>
            <Link
              href={canonicalUrl("/iet")}
              className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              UPSC Elimination Tool (IET) →
            </Link>
          </div>
        </div>
      </aside>
    </>
  )
}
