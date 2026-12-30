import Link from "next/link"
import type {
  CalloutType,
  OptionLetter,
  SolvedContentSection,
  SolvedPaperMeta,
  SolvedQuestion,
  SolvedTable,
} from "@/data/pyq-solved/types"
import type { SeriesPromo } from "@/lib/pyq/series-match"
import { PassBanner } from "@/components/test-series/PassBanner"
import { SolvedPaperDiagram } from "./SolvedPaperDiagram"
import {
  SolvedPaperHeroActions,
  SolvedPaperPalette,
  SolvedPaperProvider,
  SolvedPaperToolbar,
  SolvedProbableMcqInteractive,
  SolvedQuestionFilterItem,
  SolvedQuestionOptions,
  SolvedQuestionSolutionToggle,
} from "./SolvedPaperInteractive"
import {
  AlertTriangle,
  Ban,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  GraduationCap,
  Info,
  Lightbulb,
  ListChecks,
  Sparkles,
  Target,
  XCircle,
  Zap,
} from "lucide-react"

interface SolvedPaperServerProps {
  meta: SolvedPaperMeta
  questions: SolvedQuestion[]
  sections: { code: string; title: string; count: number; start: number; end: number }[]
  highPriorityRevision?: { group: string; items: { q: string; a: string }[] }[]
  series?: SeriesPromo | null
}

function EditorialTable({ table }: { table: SolvedTable }) {
  return (
    <div className="my-3 break-inside-avoid">
      {table.caption && (
        <p className="text-xs font-bold text-[#0F2942] dark:text-sky-200 mb-1.5 print:text-[#0F2942]">
          {table.caption}
        </p>
      )}
      <div className="overflow-x-auto rounded-lg border border-slate-300 dark:border-slate-700 print:overflow-visible">
        <table className="w-full text-left border-collapse text-xs sm:text-[13px] print:text-[9.5pt]">
          <thead className="bg-[#0F2942] text-white print:table-header-group">
            <tr>
              {table.headers.map((h, i) => (
                <th
                  key={i}
                  scope="col"
                  className="px-3 py-2 font-bold border-r border-white/15 last:border-r-0 whitespace-nowrap sm:whitespace-normal"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className={`break-inside-avoid border-t border-slate-200 dark:border-slate-700 ${
                  rIdx % 2 === 1
                    ? "bg-slate-50/90 dark:bg-slate-800/50 print:bg-slate-50"
                    : "bg-white dark:bg-slate-900/40 print:bg-white"
                }`}
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-3 py-2 align-top text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-700 last:border-r-0 leading-snug ${
                      cIdx === 0 ? "font-semibold text-[#0F2942] dark:text-sky-200 print:text-[#0F2942]" : ""
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ContentSectionBlock({ section }: { section: SolvedContentSection }) {
  return (
    <div className="space-y-2.5">
      {section.heading && (
        <h4 className="text-sm sm:text-[15px] font-bold text-[#0F2942] dark:text-sky-200 flex items-center gap-2 pt-1 print:text-[#0F2942] print:break-after-avoid">
          <span className="w-1.5 h-4 rounded-full bg-[#0F766E] shrink-0" aria-hidden="true" />
          <span>{section.heading}</span>
        </h4>
      )}

      {section.paragraphs?.map((p, i) => (
        <p
          key={i}
          className="text-[13.5px] sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 print:text-[10.5pt] print:text-slate-900"
        >
          {p}
        </p>
      ))}

      {section.formula && (
        <div className="my-2 rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 px-4 py-2.5 text-center font-mono text-xs sm:text-sm font-bold text-[#0F2942] dark:text-teal-200 break-inside-avoid">
          {section.formula}
        </div>
      )}

      {section.flowSteps && section.flowSteps.length > 0 && (
        <div className="my-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-1.5 break-inside-avoid">
          {section.flowSteps.map((step, i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <span className="w-full max-w-md rounded-md border border-[#0F766E]/40 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                {step}
              </span>
              {i < section.flowSteps!.length - 1 && (
                <span className="text-[#0F766E] dark:text-teal-400 font-bold text-xs leading-none my-0.5" aria-hidden="true">
                  ↓
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {section.bullets && section.bullets.length > 0 && (
        <ul className="space-y-1.5 pl-1">
          {section.bullets.map((b, i) => (
            <li
              key={i}
              className="flex gap-2.5 text-[13.5px] sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 print:text-[10pt]"
            >
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0F766E] shrink-0" aria-hidden="true" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}

      {section.numbered && section.numbered.length > 0 && (
        <ol className="space-y-1 list-decimal list-inside text-[13.5px] sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 pl-1">
          {section.numbered.map((n, i) => (
            <li key={i} className="font-medium">
              {n}
            </li>
          ))}
        </ol>
      )}

      {section.tables?.map((t, i) => (
        <EditorialTable key={i} table={t} />
      ))}
    </div>
  )
}

function CalloutBox({ type, text }: { type: CalloutType; text: string }) {
  const styles: Record<CalloutType, { wrapper: string; badge: string; Icon: typeof AlertTriangle }> = {
    "IMPORTANT FOR BPSC": {
      wrapper: "border-teal-300 dark:border-teal-800 bg-teal-50/80 dark:bg-teal-950/30 text-teal-950 dark:text-teal-100",
      badge: "bg-[#0F766E] text-white",
      Icon: Bookmark,
    },
    "EXAM TRAP": {
      wrapper: "border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30 text-rose-950 dark:text-rose-100",
      badge: "bg-rose-700 text-white",
      Icon: AlertTriangle,
    },
    REMEMBER: {
      wrapper: "border-amber-300 dark:border-amber-700 bg-amber-50/90 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100",
      badge: "bg-[#B45309] text-white",
      Icon: Lightbulb,
    },
    "CURRENT AFFAIRS UPDATE": {
      wrapper: "border-sky-300 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/30 text-sky-950 dark:text-sky-100",
      badge: "bg-[#0F2942] text-white",
      Icon: Sparkles,
    },
    "FACT-CHECK / KEY QUALIFICATION": {
      wrapper: "border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100",
      badge: "bg-amber-700 text-white",
      Icon: Info,
    },
    "DELETED BY BPSC": {
      wrapper: "border-amber-500 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-100",
      badge: "bg-amber-700 text-white",
      Icon: Ban,
    },
  }
  const { wrapper, badge, Icon } = styles[type]
  return (
    <div className={`my-2.5 rounded-xl border-l-4 border p-3 sm:p-3.5 text-xs sm:text-[13.5px] leading-relaxed break-inside-avoid ${wrapper}`}>
      <div className="flex items-center gap-1.5 mb-1">
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${badge}`}>
          <Icon className="w-3 h-3" aria-hidden="true" />
          {type}
        </span>
      </div>
      <p className="font-medium">{text}</p>
    </div>
  )
}

export function SolvedPaperServer({
  meta,
  questions,
  sections,
  highPriorityRevision = [],
  series,
}: SolvedPaperServerProps) {
  const paperKey = meta.slug.includes("67th")
    ? "67th"
    : meta.slug.includes("68th")
      ? "68th"
      : meta.slug.includes("69th")
        ? "69th"
        : meta.slug.includes("70th")
          ? "70th"
          : "71st"
  const setParam =
    paperKey === "68th" ? "?set=b" : paperKey === "69th" ? "?set=a" : paperKey === "71st" ? "?set=h" : ""
  const siblingPaperHref = paperKey === "70th" ? "/pyqs/71st-bpsc-prelims-solved" : "/pyqs/70th-bpsc-prelims-solved"
  const siblingPaperLabel = paperKey === "70th" ? "71st BPSC Solved Paper" : "70th BPSC Solved Paper"
  const practiceSetBase = paperKey === "70th" ? "70th-bpsc-prelims" : "71st-bpsc-prelims"
  const seriesLabel =
    paperKey === "68th" ? "Series B" : paperKey === "69th" ? "Series A" : paperKey === "71st" ? "Set H" : `${meta.year}`

  // Tiny client-safe summary map (~1.5 KB instead of ~450 KB)
  const correctByNumber: Record<number, OptionLetter | "DELETED"> = {}
  let deletedCount = 0
  for (const q of questions) {
    if (q.isDeleted) {
      correctByNumber[q.number] = "DELETED"
      deletedCount += 1
    } else {
      correctByNumber[q.number] = q.correctAnswer
    }
  }
  const scorableTotal = questions.length - deletedCount
  const questionNumbers = questions.map((q) => q.number)

  // Rotating promo banners
  const ietPromo = {
    key: "iet",
    href: "/iet",
    badge: "IET Practice · aspirantbook.com/iet",
    title: "First Ever Elimination Technique Engine (IET)",
    subtitle: "Adaptive elimination drills, instant explanations & exam readiness · aspirantbook.com/iet",
    cta: "Try IET",
    Icon: Target,
  }
  const testSeriesPromo = {
    key: "test-series",
    href: "/test-series",
    badge: "Test Series · aspirantbook.com/test-series",
    title: series ? series.title : "BPSC PYQ Test Series",
    subtitle: series
      ? `${series.totalTests} Total Tests · ${series.freeTests} Free Tests · aspirantbook.com/test-series`
      : "Full-length mock tests & CBT practice for BPSC aspirants · aspirantbook.com/test-series",
    cta: "Start Now",
    Icon: Zap,
  }
  const booksPromo = {
    key: "books",
    href: "/books",
    badge: "Books & Notes · aspirantbook.com/books",
    title: "Books for BPSC Preparation",
    subtitle: "Curated study books, Bihar Special notes & revision guides · aspirantbook.com/books",
    cta: "Explore Books",
    Icon: BookOpen,
  }
  const tutorialsPromo = {
    key: "tutorials",
    href: "/tutorials",
    badge: "Tutorials · aspirantbook.com/tutorials",
    title: "Structured BPSC Tutorials",
    subtitle: "Topic-wise lessons, flowcharts & quick revision chapters · aspirantbook.com/tutorials",
    cta: "Start Learning",
    Icon: GraduationCap,
  }
  const inlinePromos =
    paperKey === "68th"
      ? [ietPromo, testSeriesPromo, booksPromo]
      : [testSeriesPromo, booksPromo, ietPromo, tutorialsPromo]

  // Group questions by section
  const groupedSections: { code: string; title: string; items: SolvedQuestion[] }[] = []
  for (const q of questions) {
    const last = groupedSections[groupedSections.length - 1]
    if (last && last.code === q.sectionCode) last.items.push(q)
    else groupedSections.push({ code: q.sectionCode, title: q.section, items: [q] })
  }

  return (
    <SolvedPaperProvider
      slug={meta.slug}
      paperKey={paperKey}
      totalQuestions={questions.length}
      deletedCount={deletedCount}
      correctByNumber={correctByNumber}
    >
      <div className="-mx-4 sm:mx-0 max-w-7xl px-0 sm:px-2 lg:px-0 py-2 sm:py-4 pb-28 lg:pb-14 space-y-4 sm:space-y-6 solved-paper-root">
        {/* Print-only A4 Portrait Editorial Stylesheet + content-visibility */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @page { size: A4 portrait; margin: 14mm 12mm 16mm 12mm; }
              @media screen {
                .solved-paper-root article {
                  content-visibility: auto;
                  contain-intrinsic-size: auto 520px;
                }
              }
              @media print {
                body { background: #ffffff !important; color: #111827 !important; }
                header, nav, aside, footer, [data-testid="mobile-bottom-nav"], .print\\:hidden { display: none !important; }
                .solved-paper-root { max-width: 100% !important; padding: 0 !important; margin: 0 !important; }
                table { border-collapse: collapse !important; width: 100% !important; }
                thead { display: table-header-group !important; }
                tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                h2, h3, h4 { break-after: avoid !important; page-break-after: avoid !important; }
                .print-footer-note {
                  display: block !important;
                  margin-top: 24px;
                  padding-top: 8px;
                  border-top: 1px solid #cbd5e1;
                  font-size: 8.5pt;
                  color: #475569;
                  text-align: center;
                }
              }
            `,
          }}
        />

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground px-3.5 sm:px-0 print:hidden">
          <Link href="/pyqs" className="inline-flex items-center gap-1 hover:text-foreground font-medium">
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Previous Year Papers</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/bpsc" className="hover:text-foreground font-medium">
            BPSC Hub
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground font-semibold truncate">{meta.shortTitle}</span>
        </nav>

        {/* Cross-links */}
        <nav aria-label="Related BPSC resources" className="flex flex-wrap items-center gap-2 px-3.5 sm:px-0 print:hidden">
          <Link
            href="/bpsc"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5"
          >
            BPSC Preparation Hub
          </Link>
          <Link
            href={siblingPaperHref}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5"
          >
            {siblingPaperLabel}
          </Link>
          <Link
            href={`/question-answer/${practiceSetBase}/set-1`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5"
          >
            Practice Set 1
          </Link>
          <Link
            href="/question-answer/bpsc"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5"
          >
            BPSC Q&amp;A
          </Link>
        </nav>

        {/* Hero Header */}
        <section className="rounded-none sm:rounded-2xl bg-gradient-to-br from-[#0F2942] via-[#133A5A] to-[#0F766E] text-white px-3.5 py-5 sm:p-8 shadow-sm sm:shadow-md space-y-4 sm:space-y-5 print:bg-none print:bg-white print:text-[#0F2942] print:border-2 print:border-[#0F2942] print:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/15 border border-white/25 print:bg-slate-100 print:text-[#0F2942] print:border-slate-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 print:text-[#B45309]" aria-hidden="true" />
                {meta.examName} · {meta.stage}
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-100 border border-amber-300/30 print:bg-amber-50 print:text-amber-900 print:border-amber-300">
                {questions.length} / {meta.totalTargetQuestions} Questions Loaded
              </span>
            </div>
            <SolvedPaperHeroActions slug={meta.slug} setParam={setParam} />
          </div>

          <div className="space-y-2 max-w-4xl">
            <h1 className="text-xl sm:text-3xl font-black tracking-tight leading-tight">{meta.title}</h1>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed print:text-slate-700">{meta.subtitle}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/15 print:border-slate-300">
            <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 print:bg-slate-50 print:border-slate-300">
              <span className="text-[10px] uppercase tracking-wider text-white/75 block print:text-slate-500">Loaded Questions</span>
              <span className="text-base sm:text-lg font-black">{questions.length}</span>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 print:bg-slate-50 print:border-slate-300">
              <span className="text-[10px] uppercase tracking-wider text-white/75 block print:text-slate-500">Scorable</span>
              <span className="text-base sm:text-lg font-black">{scorableTotal}</span>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 print:bg-slate-50 print:border-slate-300">
              <span className="text-[10px] uppercase tracking-wider text-white/75 block print:text-slate-500">Deleted by BPSC</span>
              <span className="text-base sm:text-lg font-black text-amber-200 print:text-amber-700">{deletedCount}</span>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 print:bg-slate-50 print:border-slate-300">
              <span className="text-[10px] uppercase tracking-wider text-white/75 block print:text-slate-500">Sections</span>
              <span className="text-base sm:text-lg font-black">{sections.length}</span>
            </div>
          </div>
        </section>

        {/* Client Toolbar Island */}
        <SolvedPaperToolbar sections={sections} />

        {/* Main Content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <div className="lg:col-span-9 min-w-0 space-y-6 sm:space-y-8 print:col-span-12">
            {questions.length < meta.totalTargetQuestions && (
              <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-teal-950 dark:text-teal-100 print:hidden">
                <ListChecks className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                <span>
                  <strong>Questions 1–{questions.length} loaded.</strong> Remaining questions will appear on this page as added.
                </span>
              </div>
            )}

            {groupedSections.map((group) => (
              <section key={group.code} className="space-y-3 sm:space-y-5">
                <div className="rounded-none sm:rounded-xl bg-[#0F2942] text-white px-3.5 sm:px-4 py-2.5 sm:py-3 border-l-4 sm:border-l-8 border-[#0F766E] break-after-avoid">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-teal-200">Section {group.code}</p>
                  <h2 className="text-base sm:text-xl font-black tracking-tight">{group.title}</h2>
                </div>

                <div className="space-y-3 sm:space-y-6">
                  {group.items.map((q) => {
                    const promo =
                      q.number % 10 === 0 ? inlinePromos[((q.number / 10) - 1) % inlinePromos.length] : null
                    const PromoIcon = promo?.Icon
                    const searchIndex = `${q.title} ${q.questionText} ${q.section} ${q.quickRevTopic}`.toLowerCase()

                    return (
                      <SolvedQuestionFilterItem
                        key={q.number}
                        questionNumber={q.number}
                        sectionCode={q.sectionCode}
                        searchIndex={searchIndex}
                      >
                        <article
                          id={`q-${q.number}`}
                          data-testid={`solved-q-${q.number}`}
                          className="scroll-mt-28 sm:scroll-mt-32 rounded-none sm:rounded-2xl border-y border-x-0 sm:border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 sm:shadow-xs overflow-hidden break-inside-avoid-page print:rounded-lg print:shadow-none print:border print:border-slate-300 print:mb-5"
                        >
                          {/* Header */}
                          <div
                            className={`flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 border-b ${
                              q.isDeleted
                                ? "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800"
                                : "bg-slate-50/90 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`inline-flex items-center justify-center min-w-[36px] h-8 px-2.5 rounded-lg text-xs font-black tracking-wide shrink-0 ${
                                  q.isDeleted ? "bg-amber-600 text-white" : "bg-[#0F2942] text-white"
                                }`}
                              >
                                Q{q.number}
                              </span>
                              <h3 className="text-xs sm:text-sm font-extrabold text-[#0F2942] dark:text-sky-100 uppercase tracking-wide leading-snug print:text-[#0F2942]">
                                {q.title}
                              </h3>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {q.isDeleted && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-600 text-white uppercase tracking-wider">
                                  <Ban className="w-3 h-3" aria-hidden="true" />
                                  Deleted by BPSC
                                </span>
                              )}
                              {!q.isDeleted && q.hasCaution && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
                                  <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                                  Key Note*
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                                Sec {q.sectionCode}
                              </span>
                            </div>
                          </div>

                          {/* Body */}
                          <div className="px-3.5 py-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
                            <div className="space-y-2.5">
                              <p className="text-[14.5px] sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed print:text-[11pt]">
                                {q.questionText}
                              </p>
                              {q.statements && q.statements.length > 0 && (
                                <ul className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3 sm:p-3.5 space-y-1.5 text-[13.5px] sm:text-sm text-slate-800 dark:text-slate-100">
                                  {q.statements.map((st, idx) => (
                                    <li key={idx} className="leading-relaxed">
                                      {st}
                                    </li>
                                  ))}
                                </ul>
                              )}
                              {q.listMatch && (
                                <div className="space-y-2.5">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
                                      <p className="text-xs font-extrabold text-[#0F2942] dark:text-sky-200 uppercase tracking-wide">
                                        {q.listMatch.list1Title}
                                      </p>
                                      {q.listMatch.list1Items.map((item, idx) => (
                                        <p key={idx} className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200">
                                          {item}
                                        </p>
                                      ))}
                                    </div>
                                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
                                      <p className="text-xs font-extrabold text-[#0F766E] dark:text-teal-300 uppercase tracking-wide">
                                        {q.listMatch.list2Title}
                                      </p>
                                      {q.listMatch.list2Items.map((item, idx) => (
                                        <p key={idx} className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200">
                                          {item}
                                        </p>
                                      ))}
                                    </div>
                                  </div>
                                  {q.listMatch.promptAfter && (
                                    <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                                      {q.listMatch.promptAfter}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Tiny Client Option Picker Island */}
                            <SolvedQuestionOptions
                              questionNumber={q.number}
                              options={q.options}
                              correctAnswer={q.correctAnswer}
                              isDeleted={q.isDeleted}
                            />

                            {/* Server-rendered Detailed Solution inside Tiny Toggle */}
                            <SolvedQuestionSolutionToggle questionNumber={q.number}>
                              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-4">
                                <div
                                  className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-extrabold flex items-center gap-2 ${
                                    q.isDeleted
                                      ? "border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100"
                                      : q.hasCaution
                                        ? "border-amber-300 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100"
                                        : "border-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100"
                                  }`}
                                >
                                  {q.isDeleted ? (
                                    <Ban className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
                                  ) : q.hasCaution ? (
                                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
                                  ) : (
                                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
                                  )}
                                  <span>Correct Answer: {q.correctAnswerDisplay}</span>
                                </div>

                                {q.callouts?.map((c, idx) => (
                                  <CalloutBox key={idx} type={c.type} text={c.text} />
                                ))}

                                {q.conceptSections.map((sec, idx) => (
                                  <ContentSectionBlock key={idx} section={sec} />
                                ))}

                                {q.diagram && (
                                  <SolvedPaperDiagram
                                    type={q.diagram.type}
                                    title={q.diagram.title}
                                    caption={q.diagram.caption}
                                  />
                                )}

                                {q.optionAnalysis.length > 0 && (
                                  <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-[#0F2942] dark:text-sky-200 flex items-center gap-2">
                                      <span className="w-1.5 h-4 rounded-full bg-[#0F2942] shrink-0" aria-hidden="true" />
                                      <span>{q.optionAnalysisHeading || "Option-wise Analysis"}</span>
                                    </h4>
                                    <ul className="space-y-1.5">
                                      {q.optionAnalysis.map((oa, idx) => (
                                        <li
                                          key={idx}
                                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs sm:text-[13px] leading-snug ${
                                            oa.verdict === "correct"
                                              ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20"
                                              : oa.verdict === "caution" || oa.verdict === "deleted"
                                                ? "border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20"
                                                : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40"
                                          }`}
                                        >
                                          <span className="shrink-0 mt-0.5">
                                            {oa.verdict === "correct" ? (
                                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                                            ) : oa.verdict === "incorrect" ? (
                                              <XCircle className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                                            ) : oa.verdict === "deleted" ? (
                                              <Ban className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                                            ) : (
                                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                                            )}
                                          </span>
                                          <span className="text-slate-800 dark:text-slate-200">
                                            <strong className="mr-1">
                                              ({oa.letter}){oa.label ? ` ${oa.label}:` : ""}
                                            </strong>
                                            {oa.text}
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {q.relatedFactsSections?.map((sec, idx) => (
                                  <ContentSectionBlock key={idx} section={sec} />
                                ))}

                                {q.probableMcq && (
                                  <SolvedProbableMcqInteractive
                                    question={q.probableMcq.question}
                                    options={q.probableMcq.options}
                                    correctLetter={q.probableMcq.correctLetter}
                                    explanation={q.probableMcq.explanation}
                                  />
                                )}
                              </div>
                            </SolvedQuestionSolutionToggle>
                          </div>
                        </article>

                        {promo && PromoIcon && (
                          <Link
                            href={promo.href}
                            data-testid={`solved-paper-promo-q${q.number}`}
                            data-track="promo_banner_click"
                            data-track-location={`after_q${q.number}`}
                            data-track-item={promo.key}
                            data-track-feature="pyqs"
                            className="block rounded-none sm:rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 text-white px-4 py-5 sm:px-7 sm:py-6 shadow-sm sm:shadow-md hover:shadow-lg transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring print:hidden"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="min-w-0 space-y-1.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                                  <PromoIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  {promo.badge}
                                </span>
                                <p className="text-lg sm:text-xl font-black tracking-tight leading-snug text-white">
                                  {promo.title}
                                </p>
                                <p className="text-xs sm:text-sm text-white/90 leading-relaxed">{promo.subtitle}</p>
                              </div>
                              <span className="shrink-0 inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-white text-indigo-700 text-sm font-extrabold shadow-xs whitespace-nowrap">
                                {promo.cta}
                              </span>
                            </div>
                          </Link>
                        )}
                      </SolvedQuestionFilterItem>
                    )
                  })}
                </div>
              </section>
            ))}

            {series && (
              <Link
                href={`/test-series/${series.slug}`}
                className="block rounded-none sm:rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 text-white px-4 py-5 sm:p-6 shadow-sm sm:shadow-md hover:shadow-lg transition-shadow print:hidden"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <p className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-white/20 rounded-full px-2.5 py-0.5">
                      <Zap className="h-3 w-3" aria-hidden="true" /> Recommended Test Series
                    </p>
                    <p className="text-base sm:text-lg font-black leading-snug">{series.title}</p>
                    <p className="text-xs text-white/85">
                      {series.totalTests} Total Tests · {series.freeTests} Free Tests · Practice BPSC Prelims in CBT mode
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-white text-indigo-700 text-sm font-black shadow-xs">
                    Start Now
                  </span>
                </div>
              </Link>
            )}

            {/* Quick Revision Answer Key Table (pure server HTML) */}
            <section
              id="quick-revision-key"
              className="scroll-mt-28 sm:scroll-mt-32 rounded-none sm:rounded-2xl border-y border-x-0 sm:border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-3.5 py-4 sm:p-6 space-y-4 break-before-page"
            >
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E] dark:text-teal-400">
                  Quick Revision
                </p>
                <h2 className="text-lg sm:text-xl font-black text-[#0F2942] dark:text-sky-100">
                  Answer Key — Questions 1–{questions.length}
                </h2>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-300 dark:border-slate-700">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead className="bg-[#0F2942] text-white">
                    <tr>
                      <th className="px-3 py-2 font-bold w-14">Q.</th>
                      <th className="px-3 py-2 font-bold w-28">Correct Answer</th>
                      <th className="px-3 py-2 font-bold">Topic</th>
                    </tr>
                  </thead>
                  <tbody>
                    {questions.map((q, idx) => (
                      <tr
                        key={q.number}
                        className={`border-t border-slate-200 dark:border-slate-700 ${
                          q.isDeleted
                            ? "bg-amber-50/70 dark:bg-amber-950/30"
                            : idx % 2 === 1
                              ? "bg-slate-50/90 dark:bg-slate-800/50"
                              : "bg-white dark:bg-slate-900/40"
                        }`}
                      >
                        <td className="px-3 py-2 font-bold">
                          <a href={`#q-${q.number}`} className="text-[#0F2942] dark:text-sky-300 hover:underline">
                            {q.number}
                          </a>
                        </td>
                        <td className="px-3 py-2 font-extrabold">
                          {q.isDeleted ? (
                            <span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300">
                              <Ban className="w-3 h-3" aria-hidden="true" />
                              Deleted
                            </span>
                          ) : q.hasCaution ? (
                            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                              {q.correctAnswer}
                              {q.quickRevNote || "*"}
                              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                            </span>
                          ) : (
                            <span className="text-emerald-700 dark:text-emerald-400">{q.correctAnswer}</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{q.quickRevTopic}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {meta.quickRevFootnotes.length > 0 && (
                <div className="space-y-1 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 pt-1">
                  {meta.quickRevFootnotes.map((fn, i) => (
                    <p key={i}>{fn}</p>
                  ))}
                </div>
              )}
            </section>

            {/* High-Priority Revision (pure server HTML) */}
            {highPriorityRevision.length > 0 && (
              <section className="rounded-none sm:rounded-2xl border-y border-x-0 sm:border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-3.5 py-4 sm:p-6 space-y-4 sm:space-y-5 break-before-page">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309] dark:text-amber-400">
                    Final Rapid Review
                  </p>
                  <h2 className="text-lg sm:text-xl font-black text-[#0F2942] dark:text-sky-100">
                    High-Priority Revision — BPSC Probable Questions
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {highPriorityRevision.map((grp) => (
                    <div
                      key={grp.group}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2.5 break-inside-avoid"
                    >
                      <h3 className="text-xs sm:text-sm font-extrabold text-[#0F2942] dark:text-sky-200 border-b border-slate-200 dark:border-slate-700 pb-1.5">
                        {grp.group}
                      </h3>
                      <ul className="space-y-2">
                        {grp.items.map((item, idx) => (
                          <li key={idx} className="text-xs sm:text-[13px] leading-snug space-y-0.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{item.q}</p>
                            <p className="font-bold text-[#0F766E] dark:text-teal-300">Ans: {item.a}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <p className="hidden print-footer-note">
              AspirantBook · {meta.title} · {seriesLabel} · {meta.lastUpdated}
            </p>
          </div>

          {/* Sticky Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 space-y-5 print:hidden">
            <div className="lg:sticky lg:top-[172px] space-y-5">
              <PassBanner />
              {series && (
                <Link
                  href={`/test-series/${series.slug}`}
                  className="block rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-600 to-teal-600 text-white p-4 space-y-2 shadow-sm hover:shadow-md transition-shadow"
                >
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                    <Zap className="w-3 h-3" aria-hidden="true" /> Test Series
                  </span>
                  <p className="text-sm font-black leading-snug">{series.title}</p>
                  <p className="text-[11px] text-white/85">
                    {series.totalTests} Tests · {series.freeTests} Free
                  </p>
                  <span className="inline-flex items-center justify-center w-full min-h-[38px] rounded-xl bg-white text-indigo-700 text-xs font-extrabold">
                    Attempt Online
                  </span>
                </Link>
              )}
              <SolvedPaperPalette questionNumbers={questionNumbers} />
            </div>
          </aside>
        </div>
      </div>
    </SolvedPaperProvider>
  )
}
