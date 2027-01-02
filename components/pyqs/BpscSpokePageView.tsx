import Link from "next/link"
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Globe } from "lucide-react"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl } from "@/lib/seo"
import {
  BPSC_SAMPLE_QUESTIONS,
  BPSC_SPOKES,
  type BpscSpokeConfig,
} from "@/lib/pyqs/bpsc-programmatic-data"

const OPTION_LETTERS = ["A", "B", "C", "D"] as const

export default function BpscSpokePageView({ spoke }: { spoke: BpscSpokeConfig }) {
  const questions = BPSC_SAMPLE_QUESTIONS.filter(spoke.filterFn)
  const siblingSpokes = BPSC_SPOKES.filter((s) => s.slug !== spoke.slug)
  const pageUrl = canonicalUrl(`/pyqs/bpsc/${spoke.slug}`)

  const jsonLd = [
    buildBreadcrumbListJsonLd([
      { name: "Home", url: canonicalUrl("/") },
      { name: "PYQs", url: canonicalUrl("/pyqs") },
      { name: "BPSC", url: canonicalUrl("/pyqs/bpsc") },
      { name: spoke.titleEn, url: pageUrl },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Quiz",
      name: spoke.h1,
      description: spoke.metaDescription,
      url: pageUrl,
      isAccessibleForFree: true,
      educationalLevel: "BPSC CCE Prelims",
      inLanguage: ["en-IN", "hi-IN"],
      hasPart: questions.map((q) => ({
        "@type": "Question",
        eduQuestionType: "Multiple choice",
        text: q.questionEn,
        acceptedAnswer: {
          "@type": "Answer",
          text: q.optionsEn[q.correctIndex],
          answerExplanation: {
            "@type": "Comment",
            text: q.explanationEn,
          },
        },
        suggestedAnswer: q.optionsEn.map((opt) => ({
          "@type": "Answer",
          text: opt,
        })),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: spoke.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16 space-y-8">
      <SeoJsonLd schemas={jsonLd} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-medium">
        <Link href="/pyqs/bpsc" className="inline-flex min-h-11 items-center gap-1.5 hover:text-primary transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>BPSC PYQ Hub</span>
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold">{spoke.titleEn}</span>
      </nav>

      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 p-6 sm:p-9 text-white border border-indigo-800/40 shadow-xl space-y-4">
        <span className="inline-flex items-center rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-bold text-indigo-100">
          {spoke.badge}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
          {spoke.h1}
        </h1>
        <p className="text-sm sm:text-base text-blue-100/90 max-w-3xl leading-relaxed">
          {spoke.introEn}
        </p>
        <p className="text-xs sm:text-sm text-indigo-200/90 max-w-3xl leading-relaxed">
          {spoke.introHi}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/test-series/72nd-bpsc-prelims"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <span>Try Free 72nd BPSC Mock</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/hi/pyqs/bpsc"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span>हिन्दी हब देखें</span>
          </Link>
          {spoke.solvedHref && (
            <Link
              href={spoke.solvedHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Full 150-Q Solved Paper</span>
            </Link>
          )}
        </div>
      </section>

      {/* Bilingual Question List (10 Qs in static HTML) */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">
          {questions.length} Solved Questions with Bilingual Explanations
        </h2>
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <article key={q.id} className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="rounded-full bg-foreground px-2.5 py-0.5 text-background">Q{idx + 1}</span>
                <span className="rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 px-2.5 py-0.5">
                  {q.exam}
                </span>
                <span className="rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20 px-2.5 py-0.5 capitalize">
                  {q.subject.replace("-", " ")}
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-sm sm:text-base font-bold text-foreground leading-relaxed">{q.questionEn}</p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{q.questionHi}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {OPTION_LETTERS.map((letter, optIdx) => {
                  const isCorrect = optIdx === q.correctIndex
                  return (
                    <div
                      key={letter}
                      className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs sm:text-sm ${
                        isCorrect
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200 font-semibold"
                          : "border-border bg-background text-foreground/90"
                      }`}
                    >
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black mt-0.5 ${
                          isCorrect ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {letter}
                      </span>
                      <span>
                        {q.optionsEn[optIdx]}
                        <span className="block text-[11px] text-muted-foreground font-normal">{q.optionsHi[optIdx]}</span>
                      </span>
                    </div>
                  )
                })}
              </div>

              <details className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                <summary className="cursor-pointer min-h-11 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Answer: ({OPTION_LETTERS[q.correctIndex]}) — View Bilingual Explanation</span>
                </summary>
                <div className="mt-2 space-y-1.5 text-xs sm:text-sm text-foreground/90 leading-relaxed">
                  <p><strong>English:</strong> {q.explanationEn}</p>
                  <p className="text-muted-foreground"><strong>हिन्दी:</strong> {q.explanationHi}</p>
                </div>
              </details>
            </article>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-3">
        <h2 className="text-lg font-bold text-foreground">Frequently Asked Questions</h2>
        <div className="space-y-2">
          {spoke.faqs.map((faq) => (
            <details key={faq.q} className="rounded-xl border border-border bg-background p-3.5">
              <summary className="cursor-pointer min-h-11 flex items-center text-sm font-semibold text-foreground">
                {faq.q}
              </summary>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Cross-links to sibling spokes */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-foreground">More BPSC Prelims PYQ Hubs</h2>
        <div className="flex flex-wrap gap-2">
          {siblingSpokes.map((s) => (
            <Link
              key={s.slug}
              href={`/pyqs/bpsc/${s.slug}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:border-primary/50 transition-colors"
            >
              <span>{s.titleEn}</span>
              <ArrowRight className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
