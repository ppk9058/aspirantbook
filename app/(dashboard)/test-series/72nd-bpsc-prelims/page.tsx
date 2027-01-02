import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, FileText, Sparkles } from "lucide-react"
import GuestFreeMockCard, { type GuestMockQuestion } from "@/components/exam/GuestFreeMockCard"
import { SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = {
  title: {
    absolute: "72nd BPSC Prelims Test Series 2027 (Bilingual Free Mock)",
  },
  description:
    "Practice 72nd BPSC CCE Prelims online test series in Hindi & English with 1-click guest free mock, Bihar Special tests, schedule table, and 1/3rd negative marking.",
  alternates: { canonical: canonicalUrl("/test-series/72nd-bpsc-prelims") },
}

const BPSC_SCHEDULE = [
  { test: "Mock 01 — Free Diagnostic", scope: "Bihar Special + Ancient & Modern History", date: "Available Now", questions: "150 Qs / 150 Marks" },
  { test: "Mock 02 — Sectional", scope: "General Science (Bio, Physics, Chemistry NCERT)", date: "Week 2", questions: "150 Qs / 150 Marks" },
  { test: "Mock 03 — Sectional", scope: "Bihar Budget, Economic Survey & Census 2011", date: "Week 4", questions: "150 Qs / 150 Marks" },
  { test: "Mock 04 — Sectional", scope: "Indian Polity, Geography & Current Affairs", date: "Week 6", questions: "150 Qs / 150 Marks" },
  { test: "Full-Length Tests (FLT 1–12)", scope: "Complete 72nd BPSC CCE Prelims (Bilingual)", date: "Rolling", questions: "150 Qs Each" },
] as const

const BPSC_GUEST_MOCK: GuestMockQuestion[] = [
  {
    id: "bpsc-m1",
    subject: "Bihar Special",
    question: "The Champaran Satyagraha (1917) in Bihar opposed which colonial indigo cultivation system?",
    options: ["Ryotwari", "Tinkathia", "Mahalwari", "Izaredari"],
    correctIndex: 1,
    explanation: "Under the Tinkathia system, peasants were forced to grow indigo on 3/20th of their land. Mahatma Gandhi launched his first Indian satyagraha here on Rajkumar Shukla's invitation.",
  },
  {
    id: "bpsc-m2",
    subject: "History",
    question: "Where was the Second Buddhist Council held around 383 BCE?",
    options: ["Rajagriha", "Vaishali", "Pataliputra", "Kundalvana"],
    correctIndex: 1,
    explanation: "The Second Buddhist Council met at Vaishali under King Kalashoka and President Sabakami.",
  },
  {
    id: "bpsc-m3",
    subject: "General Science",
    question: "Which vitamin is chemically known as ascorbic acid?",
    options: ["Vitamin A", "Vitamin B1", "Vitamin C", "Vitamin D"],
    correctIndex: 2,
    explanation: "Vitamin C (ascorbic acid) prevents scurvy and supports collagen synthesis and immunity.",
  },
  {
    id: "bpsc-m4",
    subject: "Bihar Geography",
    question: "Valmiki National Park is situated in which district of Bihar?",
    options: ["West Champaran", "East Champaran", "Kaimur", "Rohtas"],
    correctIndex: 0,
    explanation: "Valmiki National Park & Tiger Reserve lies in West Champaran along the India–Nepal border.",
  },
  {
    id: "bpsc-m5",
    subject: "Modern History",
    question: "Who led the 1857 Revolt from Jagdishpur in Bihar?",
    options: ["Kunwar Singh", "Birsa Munda", "Pir Ali", "Rajendra Prasad"],
    correctIndex: 0,
    explanation: "Babu Kunwar Singh of Jagdishpur (Arrah) led the 1857 Revolt across Bihar and eastern UP.",
  },
]

export default function Bpsc72ndPrelimsLandingPage() {
  const url = canonicalUrl("/test-series/72nd-bpsc-prelims")
  const jsonLd = [
    buildBreadcrumbListJsonLd([
      { name: "Home", url: canonicalUrl("/") },
      { name: "Test Series", url: canonicalUrl("/test-series") },
      { name: "72nd BPSC Prelims", url },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: "72nd BPSC CCE Prelims Bilingual Test Series",
      description:
        "Full-length & sectional bilingual mock tests for 72nd BPSC Prelims with Bihar Special coverage, 1/3rd negative marking CBT mode, and detailed solutions.",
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
        <span className="text-foreground font-semibold">72nd BPSC Prelims</span>
      </nav>

      <header className="rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-900 p-6 sm:p-10 text-white border border-emerald-800/40 shadow-xl space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-bold text-emerald-100">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          72nd BPSC CCE • Bilingual (Hindi &amp; English)
        </span>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
          72nd BPSC Prelims Online Test Series (Free Mock &amp; Bihar Special)
        </h1>
        <p className="text-sm sm:text-base text-emerald-100/90 max-w-3xl leading-relaxed">
          Master the exact 150-question, 4-option, 1/3rd negative marking BPSC Prelims pattern with dedicated Bihar Special, History, Science, and Budget tests.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/pyqs/bpsc"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white transition-colors"
          >
            <span>Explore BPSC PYQ Hub</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/hi/pyqs/bpsc"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <span>हिन्दी PYQs पढ़ें</span>
          </Link>
        </div>
      </header>

      <GuestFreeMockCard title="72nd BPSC Prelims" questions={BPSC_GUEST_MOCK} />

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="text-lg sm:text-xl font-bold text-foreground">
            72nd BPSC Prelims Test Schedule
          </h2>
        </div>
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[540px] text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2.5 pr-3 font-bold">Test Name</th>
                <th className="py-2.5 px-3 font-bold">Syllabus Focus</th>
                <th className="py-2.5 px-3 font-bold">Schedule</th>
                <th className="py-2.5 pl-3 font-bold">Pattern</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {BPSC_SCHEDULE.map((row) => (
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
            <FileText className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="text-base font-bold text-foreground">Exam-Focused Features</h2>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
            <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" /><span>Official 150-question bilingual paper format with 1/3rd negative marking.</span></li>
            <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" /><span>Dedicated coverage of Bihar History, Rivers, Census 2011, Budget &amp; Economic Survey.</span></li>
            <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" /><span>Pairs directly with our <Link href="/pyqs/bpsc/bihar-special" className="text-primary underline">Bihar Special</Link>, <Link href="/pyqs/bpsc/history" className="text-primary underline">History</Link>, and <Link href="/pyqs/bpsc/science" className="text-primary underline">Science</Link> PYQ spokes.</span></li>
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-base font-bold text-foreground">Also Preparing for UPSC 2027?</h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Attempt our UPSC CSE Prelims 2027 diagnostic mock and explore the IET Elimination tool to boost accuracy under statement-based patterns.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/test-series/upsc-prelims-2027" className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:border-primary/50">
              UPSC Prelims 2027
            </Link>
            <Link href="/books" className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:border-primary/50">
              Current Affairs eBooks
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
