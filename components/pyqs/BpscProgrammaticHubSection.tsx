import Link from "next/link"
import { ArrowRight, BarChart3, BookOpen, CheckCircle2, Globe, Layers, TrendingUp } from "lucide-react"
import {
  BPSC_CUTOFF_TRENDS,
  BPSC_SAMPLE_QUESTIONS,
  BPSC_SPOKES,
  BPSC_SUBJECT_WEIGHTAGE,
  type BilingualQuestion,
} from "@/lib/pyqs/bpsc-programmatic-data"

interface BpscProgrammaticHubSectionProps {
  lang?: "en" | "hi"
  questions?: BilingualQuestion[]
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const

export default function BpscProgrammaticHubSection({
  lang = "en",
  questions = BPSC_SAMPLE_QUESTIONS.slice(0, 12),
}: BpscProgrammaticHubSectionProps) {
  const isHi = lang === "hi"
  const yearSpokes = BPSC_SPOKES.filter((s) => s.kind === "year")
  const subjectSpokes = BPSC_SPOKES.filter((s) => s.kind === "subject")

  return (
    <div className="space-y-8">
      {/* Language Switch Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-950/30 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Globe className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
          <span>
            {isHi
              ? "आप BPSC PYQs का हिन्दी माध्यम संस्करण देख रहे हैं।"
              : "Looking for Hindi medium BPSC PYQs (BPSC पिछले वर्ष के प्रश्न पत्र)?"}
          </span>
        </div>
        <Link
          href={isHi ? "/pyqs/bpsc" : "/hi/pyqs/bpsc"}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-bold text-white transition-colors"
        >
          <span>{isHi ? "Read in English" : "हिन्दी में पढ़ें (/hi/pyqs/bpsc)"}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Hub-and-Spoke Navigation Grid */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="text-lg sm:text-xl font-bold text-foreground">
            {isHi
              ? "वर्ष-वार एवं विषय-वार BPSC PYQ हब"
              : "Explore BPSC Prelims PYQs: Year-Wise & Subject-Wise Hubs"}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              {isHi ? "वर्ष-वार प्रश्नपत्र (Year-Wise)" : "Year-Wise Solved Hubs"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {yearSpokes.map((spoke) => (
                <Link
                  key={spoke.slug}
                  href={`/pyqs/bpsc/${spoke.slug}`}
                  className="flex flex-col justify-between min-h-11 rounded-xl border border-border bg-background p-3.5 hover:border-primary/50 hover:bg-muted/50 transition-colors"
                >
                  <span className="text-sm font-bold text-foreground">
                    {isHi ? spoke.titleHi : spoke.titleEn}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    {isHi ? "हल देखें" : "Practice"} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              {isHi ? "विषय-वार प्रश्न बैंक (Subject-Wise)" : "Subject-Wise Practice Hubs"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {subjectSpokes.map((spoke) => (
                <Link
                  key={spoke.slug}
                  href={`/pyqs/bpsc/${spoke.slug}`}
                  className="flex flex-col justify-between min-h-11 rounded-xl border border-border bg-background p-3.5 hover:border-primary/50 hover:bg-muted/50 transition-colors"
                >
                  <span className="text-sm font-bold text-foreground">
                    {isHi ? spoke.titleHi : spoke.titleEn}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    {isHi ? "अभ्यास करें" : "Explore"} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cutoff Table + Subject Weightage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-bold text-foreground">
              {isHi
                ? "BPSC प्रारंभिक परीक्षा कट-ऑफ ट्रेंड (67वीं – 71वीं)"
                : "BPSC Prelims Cutoff Trends (67th – 71st CCE)"}
            </h2>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[520px] text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2.5 pr-3 font-bold">Cycle</th>
                  <th className="py-2.5 px-2 font-bold">UR (M)</th>
                  <th className="py-2.5 px-2 font-bold">UR (F)</th>
                  <th className="py-2.5 px-2 font-bold">OBC/BC</th>
                  <th className="py-2.5 px-2 font-bold">EBC</th>
                  <th className="py-2.5 px-2 font-bold">SC</th>
                  <th className="py-2.5 pl-2 font-bold">Neg.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {BPSC_CUTOFF_TRENDS.map((row) => (
                  <tr key={row.cycle} className="hover:bg-muted/40">
                    <td className="py-2.5 pr-3 font-semibold text-foreground">
                      {row.cycle} <span className="text-muted-foreground font-normal">({row.year})</span>
                    </td>
                    <td className="py-2.5 px-2 font-bold text-emerald-700 dark:text-emerald-400">{row.urMale}</td>
                    <td className="py-2.5 px-2 text-foreground">{row.urFemale}</td>
                    <td className="py-2.5 px-2 text-foreground">{row.obc}</td>
                    <td className="py-2.5 px-2 text-foreground">{row.ebc}</td>
                    <td className="py-2.5 px-2 text-foreground">{row.sc}</td>
                    <td className="py-2.5 pl-2 text-muted-foreground">{row.negativeMarking}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {isHi
              ? "*71वीं के आँकड़े अनुमानित/प्रारंभिक हैं। कुल प्रश्न: 150 | पूर्णांक: 150।"
              : "*71st figures reflect provisional/expected benchmark. Total Questions: 150 | Total Marks: 150."}
          </p>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-bold text-foreground">
              {isHi ? "विषय-वार औसत वेटेज (150 में से)" : "Subject-Wise Weightage (Out of 150)"}
            </h2>
          </div>

          <div className="space-y-3">
            {BPSC_SUBJECT_WEIGHTAGE.map((item) => (
              <div key={item.subject} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  {item.slug ? (
                    <Link
                      href={`/pyqs/bpsc/${item.slug}`}
                      className="font-semibold text-foreground hover:text-primary hover:underline truncate"
                    >
                      {item.subject}
                    </Link>
                  ) : (
                    <span className="font-semibold text-foreground truncate">{item.subject}</span>
                  )}
                  <span className="shrink-0 font-bold text-muted-foreground">{item.range} Qs</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.colorClass}`}
                    style={{ width: `${item.barPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Static HTML Bilingual Questions Bank (10–12 Qs rendered before login wall) */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="text-lg sm:text-xl font-bold text-foreground">
                {isHi
                  ? `${questions.length} महत्वपूर्ण BPSC PYQs — विस्तृत व्याख्या सहित`
                  : `${questions.length} Solved BPSC Prelims PYQs with Bilingual Explanations`}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {isHi
                ? "बिना लॉगिन के सभी प्रश्न और व्याख्या पढ़ें। टाइमर आधारित CBT अभ्यास के लिए साइन इन करें।"
                : "Read all questions and bilingual explanations directly without logging in. Switch to CBT mode for timed mocks."}
            </p>
          </div>
          <Link
            href="/test-series/72nd-bpsc-prelims"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs sm:text-sm font-bold text-white transition-colors"
          >
            <span>{isHi ? "फ्री 72nd BPSC मॉक दें" : "Start Free 72nd BPSC Mock"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => (
            <article
              key={q.id}
              className="rounded-2xl border border-border bg-background p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="rounded-full bg-foreground px-2.5 py-0.5 text-background">
                  Q{idx + 1}
                </span>
                <span className="rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 px-2.5 py-0.5">
                  {q.exam}
                </span>
                <span className="rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20 px-2.5 py-0.5 capitalize">
                  {q.subject.replace("-", " ")}
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-sm sm:text-base font-bold text-foreground leading-relaxed">
                  {isHi ? q.questionHi : q.questionEn}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {isHi ? q.questionEn : q.questionHi}
                </p>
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
                          : "border-border bg-card text-foreground/90"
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
                        {isHi ? q.optionsHi[optIdx] : q.optionsEn[optIdx]}
                        <span className="block text-[11px] text-muted-foreground font-normal">
                          {isHi ? q.optionsEn[optIdx] : q.optionsHi[optIdx]}
                        </span>
                      </span>
                    </div>
                  )
                })}
              </div>

              <details className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                <summary className="cursor-pointer min-h-11 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isHi
                      ? `सही उत्तर: (${OPTION_LETTERS[q.correctIndex]}) — व्याख्या देखें`
                      : `Correct Answer: (${OPTION_LETTERS[q.correctIndex]}) — View Bilingual Explanation`}
                  </span>
                </summary>
                <div className="mt-2 space-y-1.5 text-xs sm:text-sm text-foreground/90 leading-relaxed">
                  <p>
                    <strong>{isHi ? "हिन्दी व्याख्या:" : "English:"}</strong>{" "}
                    {isHi ? q.explanationHi : q.explanationEn}
                  </p>
                  <p className="text-muted-foreground">
                    <strong>{isHi ? "English:" : "हिन्दी:"}</strong>{" "}
                    {isHi ? q.explanationEn : q.explanationHi}
                  </p>
                </div>
              </details>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
