import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, FileText, Sparkles } from "lucide-react"
import GuestFreeMockCard, { type GuestMockQuestion } from "@/components/exam/GuestFreeMockCard"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = {
  title: {
    absolute: "UPSC Prelims 2027 Test Series [2026–2027 Updated] | Free Mock",
  },
  description:
    "2026–2027 Updated: UPSC CSE Prelims 2027 bilingual test series with Free PDF & Solved Paper strategy, 1-click guest mock, and All-India ranking.",
  alternates: { canonical: canonicalUrl("/test-series/upsc-prelims-2027") },
}

const UPSC_SCHEDULE = [
  { test: "Mock 01 — Free Diagnostic", scope: "Indian Polity & Constitution (NCERT + Laxmikanth)", date: "Available Now", questions: "100 Qs / 200 Marks" },
  { test: "Mock 02 — Sectional", scope: "Modern Indian History & Art/Culture", date: "Week 2", questions: "100 Qs / 200 Marks" },
  { test: "Mock 03 — Sectional", scope: "Geography & Environment Ecology", date: "Week 4", questions: "100 Qs / 200 Marks" },
  { test: "Mock 04 — Sectional", scope: "Indian Economy, Budget & Economic Survey", date: "Week 6", questions: "100 Qs / 200 Marks" },
  { test: "Mock 05 — CSAT Paper II", scope: "Reading Comprehension, Quant & Reasoning", date: "Week 8", questions: "80 Qs / 200 Marks" },
  { test: "Full-Length Test Series (FLT 1–10)", scope: "Complete GS Paper I + Current Affairs (2026–27)", date: "Rolling", questions: "100 Qs Each" },
] as const

const UPSC_GUEST_MOCK: GuestMockQuestion[] = [
  {
    id: "upsc-m1",
    subject: "Indian Polity",
    question: "Which Article of the Constitution of India empowers the Supreme Court to issue writs for the enforcement of Fundamental Rights?",
    options: ["Article 226", "Article 32", "Article 136", "Article 142"],
    correctIndex: 1,
    explanation: "Article 32 grants the right to move the Supreme Court for enforcement of Fundamental Rights (described by Dr. B.R. Ambedkar as the 'heart and soul' of the Constitution). Article 226 applies to High Courts.",
  },
  {
    id: "upsc-m2",
    subject: "Indian Economy",
    question: "In the Indian context, which body chairs the Monetary Policy Committee (MPC) responsible for setting the policy repo rate?",
    options: ["Union Finance Minister", "Governor of the Reserve Bank of India", "Chief Economic Adviser", "Chairman of Finance Commission"],
    correctIndex: 1,
    explanation: "The RBI Governor is the ex-officio Chairperson of the six-member Monetary Policy Committee constituted under the amended RBI Act, 1934.",
  },
  {
    id: "upsc-m3",
    subject: "Environment",
    question: "Which of the following is a Ramsar wetland site located in Bihar?",
    options: ["Chilika Lake", "Kabar Taal (Kanwar Lake)", "Loktak Lake", "Sambhar Lake"],
    correctIndex: 1,
    explanation: "Kabar Taal (Begusarai) was designated Bihar's first Ramsar wetland site in 2020 and is Asia's largest freshwater oxbow lake.",
  },
  {
    id: "upsc-m4",
    subject: "Modern History",
    question: "Who among the following started the newspaper 'Kesari' in Marathi?",
    options: ["Gopal Krishna Gokhale", "Bal Gangadhar Tilak", "Dadabhai Naoroji", "Lala Lajpat Rai"],
    correctIndex: 1,
    explanation: "Bal Gangadhar Tilak founded Kesari (Marathi) and Mahratta (English) in 1881 to mobilize public opinion during the Indian freedom struggle.",
  },
  {
    id: "upsc-m5",
    subject: "Science & Tech",
    question: "Which phenomenon enables optical fibers to transmit high-speed internet signals over long distances?",
    options: ["Diffraction", "Total Internal Reflection", "Polarization", "Interference"],
    correctIndex: 1,
    explanation: "Optical fibers rely on Total Internal Reflection (TIR) so light stays confined within the high-refractive-index core with minimal attenuation.",
  },
]

export default function UpscPrelims2027LandingPage() {
  const url = canonicalUrl("/test-series/upsc-prelims-2027")
  const jsonLd = [
    buildBreadcrumbListJsonLd([
      { name: "Home", url: canonicalUrl("/") },
      { name: "Test Series", url: canonicalUrl("/test-series") },
      { name: "UPSC Prelims 2027", url },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: "UPSC CSE Prelims 2027 Online Test Series",
      description:
        "Comprehensive bilingual GS Paper I & CSAT mock test series for UPSC Prelims 2027 with detailed explanations, All-India Ranking, and IET elimination notes.",
      url,
      provider: { "@type": "Organization", name: "AspirantBook" },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url,
      },
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16 space-y-8">
      <SeoJsonLd schemas={jsonLd} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
        <Link href="/test-series" className="inline-flex min-h-11 items-center gap-1.5 hover:text-primary transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All Test Series</span>
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold">UPSC Prelims 2027</span>
      </nav>

      <header className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 p-6 sm:p-10 text-white border border-indigo-800/40 shadow-xl space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-bold text-indigo-100">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          UPSC CSE 2027 • GS Paper I + CSAT
        </span>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
          UPSC Prelims 2027 Online Test Series (Bilingual &amp; Free Diagnostic Mock)
        </h1>
        <p className="text-sm sm:text-base text-blue-100/90 max-w-3xl leading-relaxed">
          Build exam-hall stamina with NCERT + standard-book sectional tests, 2026–27 Current Affairs integration, and Intelligent Elimination Technique (IET) solution walkthroughs.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/test-series"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <span>Browse Full Test Series</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/iet"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <span>Try IET Elimination Tool</span>
          </Link>
        </div>
      </header>

      <GuestFreeMockCard title="UPSC Prelims 2027" questions={UPSC_GUEST_MOCK} />

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="text-lg sm:text-xl font-bold text-foreground">
            UPSC Prelims 2027 Test Schedule
          </h2>
        </div>
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[540px] text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2.5 pr-3 font-bold">Test Name</th>
                <th className="py-2.5 px-3 font-bold">Syllabus Coverage</th>
                <th className="py-2.5 px-3 font-bold">Schedule</th>
                <th className="py-2.5 pl-3 font-bold">Pattern</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {UPSC_SCHEDULE.map((row) => (
                <tr key={row.test} className="hover:bg-muted/40">
                  <td className="py-2.5 pr-3 font-semibold text-foreground">{row.test}</td>
                  <td className="py-2.5 px-3 text-muted-foreground">{row.scope}</td>
                  <td className="py-2.5 px-3 font-medium text-emerald-700 dark:text-emerald-400">{row.date}</td>
                  <td className="py-2.5 pl-3 text-foreground">{row.questions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-base font-bold text-foreground">Syllabus Coverage &amp; Key Highlights</h2>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
            <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" /><span>100% aligned with UPSC Civil Services Prelims GS I &amp; CSAT pattern (1/3rd negative marking).</span></li>
            <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" /><span>Detailed bilingual explanations with IET elimination clues for tricky statement-based MCQs.</span></li>
            <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" /><span>Cross-linked with <Link href="/tutorials" className="text-primary underline">Interactive Study Notes</Link> and <Link href="/books" className="text-primary underline">eBook PDFs</Link>.</span></li>
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-base font-bold text-foreground">Prepare Alongside BPSC 72nd CCE</h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Preparing for both UPSC and Bihar PCS? Switch seamlessly to our bilingual 72nd BPSC Prelims Test Series and solved PYQ hub.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/test-series/72nd-bpsc-prelims" className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:border-primary/50">
              72nd BPSC Test Series
            </Link>
            <Link href="/pyqs/bpsc" className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:border-primary/50">
              BPSC PYQ Hub
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
