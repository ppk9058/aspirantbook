"use client"

import { useState } from "react"
import type {
  CalloutType,
  OptionLetter,
  SolvedContentSection,
  SolvedQuestion,
  SolvedTable,
} from "@/data/pyq-solved/types"
import { SolvedPaperDiagram } from "./SolvedPaperDiagram"
import { trackEvent } from "@/lib/analytics/events"
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BookOpen,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Ban,
  Info,
  Bookmark,
  Sparkles,
} from "lucide-react"

interface SolvedQuestionCardProps {
  question: SolvedQuestion
  forceExpanded: boolean
  selectedOption?: OptionLetter
  onSelectOption: (questionNumber: number, letter: OptionLetter) => void
  onResetOption: (questionNumber: number) => void
  analytics?: {
    feature: string
    paper: string
    surface: string
  }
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
              <span
                className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0F766E] shrink-0"
                aria-hidden="true"
              />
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
  const styles: Record<
    CalloutType,
    { wrapper: string; badge: string; Icon: typeof AlertTriangle }
  > = {
    "IMPORTANT FOR BPSC": {
      wrapper:
        "border-teal-300 dark:border-teal-800 bg-teal-50/80 dark:bg-teal-950/30 text-teal-950 dark:text-teal-100",
      badge: "bg-[#0F766E] text-white",
      Icon: Bookmark,
    },
    "EXAM TRAP": {
      wrapper:
        "border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30 text-rose-950 dark:text-rose-100",
      badge: "bg-rose-700 text-white",
      Icon: AlertTriangle,
    },
    REMEMBER: {
      wrapper:
        "border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100",
      badge: "bg-amber-700 text-white",
      Icon: Lightbulb,
    },
    "CURRENT AFFAIRS UPDATE": {
      wrapper:
        "border-sky-300 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/30 text-sky-950 dark:text-sky-100",
      badge: "bg-[#0F2942] text-white",
      Icon: Info,
    },
    "FACT-CHECK / KEY QUALIFICATION": {
      wrapper:
        "border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100",
      badge: "bg-amber-700 text-white",
      Icon: AlertTriangle,
    },
    "DELETED BY BPSC": {
      wrapper:
        "border-amber-400 dark:border-amber-700 bg-amber-100/80 dark:bg-amber-950/50 text-amber-950 dark:text-amber-100",
      badge: "bg-amber-700 text-white",
      Icon: Ban,
    },
  }

  const { wrapper, badge, Icon } = styles[type]

  return (
    <div
      className={`rounded-xl border-l-4 border ${wrapper} p-3 sm:p-3.5 text-xs sm:text-[13.5px] leading-relaxed break-inside-avoid`}
    >
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${badge}`}
        >
          <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
          {type}
        </span>
      </div>
      <p className="font-medium">{text}</p>
    </div>
  )
}

export function SolvedQuestionCard({
  question,
  forceExpanded,
  selectedOption,
  onSelectOption,
  onResetOption,
  analytics,
}: SolvedQuestionCardProps) {
  const [localExpanded, setLocalExpanded] = useState(false)
  const [mcqChoice, setMcqChoice] = useState<OptionLetter | null>(null)

  const hasAttempted = Boolean(selectedOption)
  const isRevealed = forceExpanded || localExpanded || hasAttempted

  const trackAction = (action: string, detail?: string) => {
    if (!analytics) return
    trackEvent("pyq_study_action", {
      ...analytics,
      action,
      ...(detail ? { detail } : {}),
    })
  }

  const handleToggleSolution = () => {
    const next = !localExpanded
    setLocalExpanded(next)
    trackAction("toggle_solution", next ? "open" : "close")
  }

  const handleSelectOption = (letter: OptionLetter) => {
    onSelectOption(question.number, letter)
    trackAction("select_option", `q_${question.number}`)
  }

  const handleResetOption = () => {
    onResetOption(question.number)
    trackAction("reset_option", `q_${question.number}`)
  }

  return (
    <article
      id={`q-${question.number}`}
      data-testid={`solved-q-${question.number}`}
      className="scroll-mt-28 sm:scroll-mt-32 rounded-none sm:rounded-2xl border-y border-x-0 sm:border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 sm:shadow-xs overflow-hidden break-inside-avoid-page print:rounded-lg print:shadow-none print:border print:border-slate-300 print:mb-5"
    >
      {/* Question Panel Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 border-b ${
          question.isDeleted
            ? "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800"
            : "bg-slate-50/90 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`inline-flex items-center justify-center min-w-[36px] h-8 px-2.5 rounded-lg text-xs font-black tracking-wide shrink-0 ${
              question.isDeleted
                ? "bg-amber-600 text-white"
                : "bg-[#0F2942] text-white"
            }`}
          >
            Q{question.number}
          </span>
          <h3 className="text-xs sm:text-sm font-extrabold text-[#0F2942] dark:text-sky-100 uppercase tracking-wide leading-snug print:text-[#0F2942]">
            {question.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {question.isDeleted && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-600 text-white uppercase tracking-wider">
              <Ban className="w-3 h-3" aria-hidden="true" />
              Deleted by BPSC
            </span>
          )}
          {!question.isDeleted && question.hasCaution && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              Key Note*
            </span>
          )}
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-teal-300 border border-teal-200 dark:border-teal-800">
            Sec {question.sectionCode}
          </span>
        </div>
      </div>

      {/* Original Question Body & Interactive Options */}
      <div className="px-3.5 py-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
        <div className="space-y-2.5">
          <p className="text-[14.5px] sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed print:text-[11pt]">
            {question.questionText}
          </p>

          {question.statements && question.statements.length > 0 && (
            <ul className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3 sm:p-3.5 space-y-1.5 text-[13.5px] sm:text-sm text-slate-800 dark:text-slate-100">
              {question.statements.map((st, idx) => (
                <li key={idx} className="leading-relaxed">
                  {st}
                </li>
              ))}
            </ul>
          )}

          {question.listMatch && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
                  <p className="text-xs font-extrabold text-[#0F2942] dark:text-sky-200 uppercase tracking-wide">
                    {question.listMatch.list1Title}
                  </p>
                  {question.listMatch.list1Items.map((item, idx) => (
                    <p key={idx} className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200">
                      {item}
                    </p>
                  ))}
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
                  <p className="text-xs font-extrabold text-[#0F766E] dark:text-teal-300 uppercase tracking-wide">
                    {question.listMatch.list2Title}
                  </p>
                  {question.listMatch.list2Items.map((item, idx) => (
                    <p key={idx} className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200">
                      {item}
                    </p>
                  ))}
                </div>
              </div>
              {question.listMatch.promptAfter && (
                <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {question.listMatch.promptAfter}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Interactive MCQ Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label={`Options for Question ${question.number}`}>
          {question.options.map((opt) => {
            const isSelected = selectedOption === opt.letter
            const isCorrectOpt = !question.isDeleted && opt.letter === question.correctAnswer
            const showFeedback = hasAttempted

            let btnClasses =
              "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 hover:border-[#0F766E] hover:bg-teal-50/40 dark:hover:bg-teal-950/20 text-slate-800 dark:text-slate-100"

            if (question.isDeleted) {
              btnClasses = isSelected
                ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100"
                : "border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200"
            } else if (showFeedback) {
              if (isCorrectOpt) {
                btnClasses =
                  "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold ring-1 ring-emerald-500/30"
              } else if (isSelected) {
                btnClasses =
                  "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100 font-semibold"
              } else {
                btnClasses =
                  "border-slate-200/70 dark:border-slate-800 text-slate-500 dark:text-slate-400 opacity-80"
              }
            }

            return (
              <button
                key={opt.letter}
                type="button"
                onClick={() => handleSelectOption(opt.letter)}
                className={`w-full flex items-start justify-between gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-xl border text-left text-xs sm:text-[13.5px] leading-snug transition-all cursor-pointer print:border-slate-300 print:bg-white print:text-slate-900 print:min-h-0 ${btnClasses}`}
              >
                <div className="flex items-start gap-2 min-w-0">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-extrabold shrink-0 mt-0.5 ${
                      showFeedback && isCorrectOpt
                        ? "bg-emerald-600 text-white"
                        : showFeedback && isSelected && !isCorrectOpt && !question.isDeleted
                        ? "bg-rose-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-[#0F2942] dark:text-sky-200"
                    }`}
                  >
                    {opt.letter}
                  </span>
                  <span className="break-words">{opt.text}</span>
                </div>
                {showFeedback && !question.isDeleted && (
                  <span className="shrink-0 mt-0.5 print:hidden">
                    {isCorrectOpt && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    )}
                    {isSelected && !isCorrectOpt && (
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                    )}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Attempt Feedback + Reveal Solution Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 print:hidden">
          <div className="flex items-center gap-2 text-xs font-semibold">
            {hasAttempted && question.isDeleted && (
              <span className="text-amber-700 dark:text-amber-300">
                Note: This question was deleted by BPSC — not evaluated.
              </span>
            )}
            {hasAttempted && !question.isDeleted && selectedOption === question.correctAnswer && (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Correct! ({question.correctAnswer})
              </span>
            )}
            {hasAttempted && !question.isDeleted && selectedOption !== question.correctAnswer && (
              <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
                <XCircle className="w-4 h-4" aria-hidden="true" />
                Incorrect — Correct answer is ({question.correctAnswer})
              </span>
            )}
            {hasAttempted && (
              <button
                type="button"
                onClick={handleResetOption}
                className="text-[11px] font-semibold text-slate-500 hover:text-foreground underline ml-1 cursor-pointer"
              >
                Retry
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleSolution}
            aria-expanded={isRevealed}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold border border-[#0F2942]/20 dark:border-sky-800 bg-[#0F2942]/5 dark:bg-sky-950/40 text-[#0F2942] dark:text-sky-200 hover:bg-[#0F2942]/10 dark:hover:bg-sky-950/70 transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isRevealed ? "Hide Detailed Solution" : "Show Answer & Detailed Solution"}</span>
            {isRevealed ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Structured Detailed Solution — always shown in print! */}
        <div className={isRevealed ? "block space-y-4 pt-3 border-t border-slate-200 dark:border-slate-700" : "hidden print:block print:space-y-4 print:pt-3 print:border-t print:border-slate-300"}>
          {/* Correct Answer Banner (dark green border, or amber if DELETED) */}
          {question.isDeleted ? (
            <div className="rounded-xl border-l-4 border-amber-600 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-2.5 flex items-center gap-2 text-sm font-extrabold text-amber-900 dark:text-amber-200">
              <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Official Status: DELETED BY BPSC — NOT EVALUATED</span>
            </div>
          ) : (
            <div className="rounded-xl border-l-4 border-emerald-700 bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 flex flex-wrap items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-emerald-900 dark:text-emerald-200">Correct Answer:</span>
              <strong className="font-extrabold text-emerald-950 dark:text-emerald-100">
                {question.correctAnswerDisplay}
              </strong>
            </div>
          )}

          {/* 1-3. Concept / Background / Detailed Explanation + Tables */}
          <div className="space-y-4">
            {question.conceptSections.map((sec, i) => (
              <ContentSectionBlock key={i} section={sec} />
            ))}
          </div>

          {/* Visual Diagram (if available) */}
          {question.diagram && (
            <SolvedPaperDiagram
              type={question.diagram.type}
              title={question.diagram.title}
              caption={question.diagram.caption}
            />
          )}

          {/* 4. Option-wise Analysis */}
          {question.optionAnalysis.length > 0 && (
            <div className="space-y-2 break-inside-avoid">
              <h4 className="text-sm sm:text-[15px] font-bold text-[#0F2942] dark:text-sky-200 flex items-center gap-2 print:text-[#0F2942]">
                <span className="w-1.5 h-4 rounded-full bg-[#B45309] shrink-0" aria-hidden="true" />
                <span>{question.optionAnalysisHeading || "Option-wise analysis"}</span>
              </h4>
              <ul className="space-y-1.5">
                {question.optionAnalysis.map((oa) => {
                  const classes =
                    oa.verdict === "correct"
                      ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/25 text-emerald-950 dark:text-emerald-100"
                      : oa.verdict === "caution" || oa.verdict === "deleted"
                      ? "border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/25 text-amber-950 dark:text-amber-100"
                      : "border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/20 text-rose-950 dark:text-rose-100"

                  const tagColor =
                    oa.verdict === "correct"
                      ? "text-emerald-700 dark:text-emerald-300"
                      : oa.verdict === "caution" || oa.verdict === "deleted"
                      ? "text-amber-800 dark:text-amber-300"
                      : "text-rose-700 dark:text-rose-300"

                  const tagText =
                    oa.verdict === "correct"
                      ? "Correct"
                      : oa.verdict === "caution"
                      ? "Caution"
                      : oa.verdict === "deleted"
                      ? "Not Evaluated"
                      : "Incorrect"

                  return (
                    <li
                      key={oa.letter}
                      className={`rounded-lg border px-3 py-2 text-xs sm:text-[13.5px] leading-relaxed ${classes}`}
                    >
                      <strong>
                        {oa.letter}
                        {oa.label ? ` — ${oa.label}` : ""}:
                      </strong>{" "}
                      <span className={`font-bold ${tagColor}`}>{tagText}.</span>{" "}
                      <span>{oa.text}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {/* 5. Related BPSC Facts / Comparison Tables */}
          {question.relatedFactsSections?.map((sec, i) => (
            <ContentSectionBlock key={i} section={sec} />
          ))}

          {/* 6. Callouts (Exam Trap, Important for BPSC, Current Affairs Update, Fact-Check, Deleted) */}
          {question.callouts && question.callouts.length > 0 && (
            <div className="space-y-2">
              {question.callouts.map((c, i) => (
                <CalloutBox key={i} type={c.type} text={c.text} />
              ))}
            </div>
          )}

          {/* 7. Interactive Probable BPSC MCQ */}
          {question.probableMcq && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/25 p-3.5 sm:p-4 space-y-2.5 break-inside-avoid print:bg-slate-50 print:border-slate-300">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 print:text-[#0F2942]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Probable BPSC MCQ</span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                {question.probableMcq.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {question.probableMcq.options.map((mo) => {
                  const picked = mcqChoice === mo.letter
                  const isRight = mo.letter === question.probableMcq!.correctLetter
                  let cls =
                    "border-indigo-200/80 dark:border-indigo-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-indigo-400"
                  if (mcqChoice) {
                    if (isRight) {
                      cls =
                        "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold"
                    } else if (picked) {
                      cls =
                        "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100 font-semibold"
                    } else {
                      cls =
                        "border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400"
                    }
                  }
                  return (
                    <button
                      key={mo.letter}
                      type="button"
                      onClick={() => {
                        setMcqChoice(mo.letter)
                        trackAction("probable_mcq_select")
                      }}
                      className={`flex items-start gap-2 rounded-lg border px-3 py-2 min-h-[38px] text-left text-xs leading-snug transition-colors cursor-pointer print:bg-white print:border-slate-300 ${cls}`}
                    >
                      <strong className="shrink-0">({mo.letter})</strong>
                      <span>{mo.text}</span>
                    </button>
                  )
                })}
              </div>
              <p
                className={`text-xs leading-relaxed pt-1 ${
                  mcqChoice ? "block" : "hidden print:block"
                } text-slate-700 dark:text-slate-200`}
              >
                <strong className="text-emerald-700 dark:text-emerald-400">
                  Answer: ({question.probableMcq.correctLetter}).
                </strong>{" "}
                {question.probableMcq.explanation}
              </p>
              {!mcqChoice && (
                <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 flex items-center gap-1 print:hidden">
                  <HelpCircle className="w-3 h-3" aria-hidden="true" />
                  Tap an option to test yourself.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
