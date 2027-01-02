import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Globe, Sparkles } from "lucide-react"
import BpscProgrammaticHubSection from "@/components/pyqs/BpscProgrammaticHubSection"
import { BPSC_SAMPLE_QUESTIONS } from "@/lib/pyqs/bpsc-programmatic-data"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl } from "@/lib/seo"

export const revalidate = 3600

const enUrl = canonicalUrl("/pyqs/bpsc")
const hiUrl = canonicalUrl("/hi/pyqs/bpsc")

export const metadata: Metadata = {
  title: {
    absolute: "BPSC पिछले वर्ष के प्रश्न पत्र (1992–2026) हल सहित | AspirantBook",
  },
  description:
    "BPSC प्रारंभिक परीक्षा के पिछले वर्ष के प्रश्न पत्र (71वीं, 70वीं, 69वीं) हिन्दी व्याख्या, कट-ऑफ ट्रेंड और विषय-वार वेटेज सहित मुफ़्त में हल करें।",
  alternates: {
    canonical: hiUrl,
    languages: {
      "en-IN": enUrl,
      "hi-IN": hiUrl,
      "x-default": enUrl,
    },
  },
}

export default function HindiBpscPyqsHubPage() {
  const questions = BPSC_SAMPLE_QUESTIONS.slice(0, 12)
  const jsonLd = [
    buildBreadcrumbListJsonLd([
      { name: "होम", url: canonicalUrl("/") },
      { name: "PYQs", url: canonicalUrl("/pyqs") },
      { name: "BPSC पिछले वर्ष के प्रश्न पत्र", url: hiUrl },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Quiz",
      name: "BPSC प्रारंभिक परीक्षा पिछले वर्ष के प्रश्न पत्र (हिन्दी)",
      inLanguage: "hi-IN",
      isAccessibleForFree: true,
      url: hiUrl,
      hasPart: questions.map((q) => ({
        "@type": "Question",
        eduQuestionType: "Multiple choice",
        text: q.questionHi,
        acceptedAnswer: {
          "@type": "Answer",
          text: q.optionsHi[q.correctIndex],
          answerExplanation: { "@type": "Comment", text: q.explanationHi },
        },
        suggestedAnswer: q.optionsHi.map((opt) => ({ "@type": "Answer", text: opt })),
      })),
    },
  ]

  return (
    <div lang="hi" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16 space-y-8">
      <SeoJsonLd schemas={jsonLd} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
        <Link href="/pyqs" className="inline-flex min-h-11 items-center gap-1.5 hover:text-primary transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>सभी PYQs</span>
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold">BPSC (हिन्दी)</span>
      </nav>

      <header className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-6 sm:p-10 text-white border border-blue-900/40 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 px-3 py-1 text-xs font-semibold text-blue-100">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            हिन्दी माध्यम • 71वीं, 70वीं, 69वीं CCE
          </span>
          <Link
            href="/pyqs/bpsc"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1 text-xs font-semibold text-white transition-colors"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            English Version
          </Link>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
          BPSC पिछले वर्ष के प्रश्न पत्र (विषय-वार एवं वर्ष-वार हल सहित)
        </h1>
        <p className="text-sm sm:text-base text-blue-100/90 max-w-3xl leading-relaxed">
          72वीं BPSC प्रारंभिक परीक्षा की तैयारी के लिए 67वीं से 71वीं तक के कट-ऑफ ट्रेंड, विषय-वार वेटेज (इतिहास, विज्ञान, बिहार विशेष) और द्विभाषी व्याख्या सहित महत्वपूर्ण प्रश्न यहाँ पढ़ें।
        </p>
      </header>

      <BpscProgrammaticHubSection lang="hi" questions={questions} />
    </div>
  )
}
