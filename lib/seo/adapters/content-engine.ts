import {
  canonicalUrl,
  hreflangAlternates,
  safeJsonLdStringify,
  buildBreadcrumbListJsonLd,
  getBaseUrl,
} from "../core"
import type {
  SeoQuestionInput,
  SeoModelOutput,
} from "../../modules/content-engine/seo-model"
import {
  qaPath,
  homeHubPath,
  examHubPath,
  subjectHubPath,
} from "../../modules/content-engine/paths"
import { shortQ } from "../../modules/content-engine/parser"
import {
  getHindiSubject,
  getHindiTopic,
} from "../../modules/content-engine/taxonomy"

/**
 * Adapter for Content Engine module.
 * Maps ContentEngineQuestion data through the shared SEO core.
 * Guarantees 100% byte-identical output to legacy seo-model.ts.
 */
export function adaptContentEngineSeo(
  question: SeoQuestionInput,
  lang: "en" | "hi",
  baseUrl?: string
): SeoModelOutput {
  const isHi = lang === "hi"
  const cleanBase = getBaseUrl(baseUrl)

  // Determine active text based on requested language
  const qText = isHi && question.hindiTwin?.q ? question.hindiTwin.q : question.q
  const options = isHi && question.hindiTwin?.o ? question.hindiTwin.o : question.o
  const subName = isHi
    ? getHindiSubject(question.sub || "Uncategorized")
    : question.sub || "Uncategorized"
  const topName = isHi
    ? question.hindiTwin?.top || getHindiTopic(question.top || "General")
    : question.top || "General"

  const examLabel = question.exam ? question.exam.trim() : "Exam"
  const yearStr = question.year ? ` ${question.year}` : ""
  const correctOptionText =
    question.a > -1 && question.a < options.length ? options[question.a] : ""

  const truncateWord = (text: string, maxLen: number): string => {
    const clean = text.replace(/\s+/g, " ").trim()
    if (clean.length <= maxLen) return clean
    const cut = clean.slice(0, maxLen)
    const lastSpace = cut.lastIndexOf(" ")
    return (lastSpace > Math.floor(maxLen * 0.5) ? cut.slice(0, lastSpace) : cut).replace(/[.,;:?!—-]+$/, "").trim()
  }

  const buildQaTitleEn = (): string => {
    const fullSuffix = ` — Answer & Explanation (${examLabel} PYQ) | AspirantBook`
    if (fullSuffix.length < 48) {
      const hookMax = 60 - fullSuffix.length
      const hook = truncateWord(qText, hookMax)
      if (hook.length >= 10) return `${hook}${fullSuffix}`
    }
    const shortSuffix = ` — Answer (${examLabel} PYQ) | AspirantBook`
    if (shortSuffix.length < 50) {
      const hookMax = 60 - shortSuffix.length
      const hook = truncateWord(qText, hookMax)
      if (hook.length >= 8) return `${hook}${shortSuffix}`
    }
    const minSuffix = " | AspirantBook"
    return `${truncateWord(qText, 60 - minSuffix.length)}${minSuffix}`
  }

  const buildQaDescEn = (): string => {
    const answerLead = correctOptionText
      ? `Answer: ${correctOptionText}.`
      : `Solved ${examLabel}${yearStr} MCQ.`
    const examTag = `${examLabel}${yearStr}`.trim()
    const cta = "Read step-by-step explanation & practice free PYQs."
    const base = `${answerLead} (${examTag} — ${subName}${topName && topName !== "General" ? `, ${topName}` : ""}). ${cta}`
    if (base.length >= 140 && base.length <= 155) return base
    if (base.length > 155) {
      const trimmed = truncateWord(base, 154)
      return trimmed.endsWith(".") ? trimmed : `${trimmed}.`
    }
    // Pad gently to 140–155 chars without fluff
    const padded = `${base} Free solved papers on AspirantBook.`
    if (padded.length <= 155) return padded
    const trimmed = truncateWord(padded, 154)
    return trimmed.endsWith(".") ? trimmed : `${trimmed}.`
  }

  const title = isHi
    ? `${truncateWord(qText, 40)} | ${topName}${examLabel ? " " + examLabel : ""}${yearStr} MCQ`
    : buildQaTitleEn()

  const desc = isHi
    ? `${qText.slice(0, 90)} उत्तर${correctOptionText ? ": " + correctOptionText : ""} — मुख्य बिंदु और व्याख्या सहित। ${topName}${question.exam ? ", " + question.exam : ""}${yearStr}.`.slice(
        0,
        155
      )
    : buildQaDescEn()

  // Canonical paths
  const enPath = qaPath("en", question.exam, question.sub, question.slug)
  const hiPath = qaPath("hi", question.exam, question.sub, question.slug)
  const canonicalPath = isHi ? hiPath : enPath
  const fullCanonicalUrl = canonicalUrl(canonicalPath, cleanBase)

  // Robots indexing rule:
  // - English is indexable if isPublished is true.
  // - Hindi is indexable only if isPublished is true AND hindiTwin.isReviewed is true.
  const isIndexable = isHi
    ? question.isPublished && Boolean(question.hindiTwin?.isReviewed)
    : question.isPublished

  const robots = isIndexable ? "index, follow" : "noindex, follow"

  // Hreflang alternates:
  const hasReviewedHindi = Boolean(question.hindiTwin?.isReviewed)
  const hreflang = hreflangAlternates(
    { en: enPath, hi: hiPath },
    hasReviewedHindi,
    cleanBase
  )

  // Breadcrumbs
  const homePath = homeHubPath(lang)
  const examPath = examHubPath(question.exam || "general", lang)
  const subPath = subjectHubPath(question.exam || "general", question.sub || "general", lang)

  const breadcrumbs = [
    { name: isHi ? "होम" : "Home", url: `${cleanBase}${homePath}` },
    { name: question.exam || (isHi ? "सामान्य" : "General"), url: `${cleanBase}${examPath}` },
    { name: subName, url: `${cleanBase}${subPath}` },
    { name: shortQ(qText), url: fullCanonicalUrl },
  ]

  const breadcrumbListJsonLd = buildBreadcrumbListJsonLd(breadcrumbs)

  // Quiz JSON-LD (only included if answer is valid)
  let quizJsonLd: Record<string, unknown> | null = null
  if (question.a > -1 && question.a < options.length) {
    const effectiveExp = (question.resolvedExp || question.exp || "").slice(0, 500)
    quizJsonLd = {
      "@context": "https://schema.org/",
      "@type": "Quiz",
      name: qText.slice(0, 110),
      about: {
        "@type": "Thing",
        name: topName,
      },
      educationalLevel: "Competitive exam",
      assesses: topName,
      ...(isHi ? { inLanguage: "hi" } : {}),
      hasPart: [
        {
          "@type": "Question",
          eduQuestionType: "Multiple choice",
          text: qText,
          acceptedAnswer: {
            "@type": "Answer",
            text: correctOptionText,
            answerExplanation: {
              "@type": "Comment",
              text: effectiveExp,
            },
          },
          suggestedAnswer: options
            .filter((_, idx) => idx !== question.a)
            .map((t) => ({
              "@type": "Answer",
              text: t,
            })),
        },
      ],
    }
  }

  const jsonLdScripts = [
    breadcrumbListJsonLd,
    isIndexable && quizJsonLd ? quizJsonLd : null,
  ].filter(Boolean)

  const jsonLdScriptString = jsonLdScripts
    .map(
      (schema) =>
        `<script type="application/ld+json">${safeJsonLdStringify(schema)}</script>`
    )
    .join("\n")

  return {
    title,
    description: desc,
    canonicalPath,
    canonicalUrl: fullCanonicalUrl,
    robots,
    hreflang,
    breadcrumbs,
    jsonLd: {
      breadcrumbList: breadcrumbListJsonLd,
      quiz: quizJsonLd,
    },
    jsonLdScriptString,
  }
}
