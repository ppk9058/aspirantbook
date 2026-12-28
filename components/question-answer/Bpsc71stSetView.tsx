"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { PassBanner } from "@/components/test-series/PassBanner"
import { QuestionActions } from "@/components/pyq/QuestionActions"
import { SolvedQuestionCard } from "@/components/pyqs/solved/SolvedQuestionCard"
import { trackEvent } from "@/lib/analytics/events"
import type { OptionLetter, SolvedQuestion } from "@/data/pyq-solved/types"
import type { SeriesPromo } from "@/lib/pyq/series-match"
import {
  ChevronLeft,
  ChevronRight,
  Zap,
  CalendarDays,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Layers,
  ChevronDown,
  ChevronUp,
} from "lucide-react"

interface Bpsc71stSetViewProps {
  setNumber: number
  totalSets: number
  startQ: number
  endQ: number
  questions: SolvedQuestion[]
  series?: SeriesPromo | null
}

export function Bpsc71stSetView({
  setNumber,
  totalSets,
  startQ,
  endQ,
  questions,
  series,
}: Bpsc71stSetViewProps) {
  const [answers, setAnswers] = useState<Record<number, OptionLetter>>({})
  const [expandAll, setExpandAll] = useState(true)
  const completedRef = useRef(false)
  const analyticsBase = { feature: "qna", paper: "71st", surface: "practice_set" }

  const stats = useMemo(() => {
    let attempted = 0
    let correct = 0
    let deletedCount = 0
    for (const q of questions) {
      if (q.isDeleted) {
        deletedCount += 1
        continue
      }
      const picked = answers[q.number]
      if (picked) {
        attempted += 1
        if (picked === q.correctAnswer) correct += 1
      }
    }
    return {
      attempted,
      correct,
      deletedCount,
      accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
    }
  }, [questions, answers])

  const trackAction = (action: string, detail?: string) => {
    trackEvent("pyq_study_action", {
      ...analyticsBase,
      action,
      ...(detail ? { detail } : {}),
    })
  }

  const handleToggleMode = () => {
    const next = !expandAll
    setExpandAll(next)
    trackAction("toggle_mode", next ? "solutions" : "self_test")
  }

  const scorableTotal = questions.filter((q) => !q.isDeleted).length
  useEffect(() => {
    if (stats.attempted > 0 && stats.attempted >= scorableTotal) {
      if (!completedRef.current) {
        completedRef.current = true
        trackEvent("pyq_study_action", {
          feature: "qna",
          paper: "71st",
          surface: "practice_set",
          action: "set_completed",
          detail: `set_${setNumber}`,
        })
      }
    } else {
      completedRef.current = false
    }
  }, [stats.attempted, scorableTotal, setNumber])

  const handleSelectOption = (num: number, letter: OptionLetter) => {
    setAnswers((prev) => ({ ...prev, [num]: letter }))
  }

  const handleResetOption = (num: number) => {
    setAnswers((prev) => {
      const next = { ...prev }
      delete next[num]
      return next
    })
  }

  const prevSet = setNumber > 1 ? setNumber - 1 : null
  const nextSet = setNumber < totalSets ? setNumber + 1 : null

  return (
    <div className="-mx-4 sm:mx-0 px-0 py-2 sm:py-4 max-w-7xl space-y-4 sm:space-y-6">
      {/* Breadcrumb Navigation (matching /question-answer format) */}
      <nav
        aria-label="Breadcrumb"
        className="text-xs sm:text-sm text-muted-foreground flex flex-wrap items-center gap-1.5 px-3.5 sm:px-0 print:hidden"
      >
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/bpsc" className="hover:text-foreground transition-colors">
          BPSC Hub
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/question-answer" className="hover:text-foreground transition-colors">
          Question &amp; Answer
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/pyqs/71st-bpsc-prelims-solved" className="hover:text-foreground transition-colors">
          71st BPSC Prelims
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground font-semibold">
          Set {setNumber} (Q{startQ}–Q{endQ})
        </span>
      </nav>

      {/* Badges Bar & Question Actions (matching PublicQuestionView) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-0 pt-0.5">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <Badge variant="default" className="text-xs bg-primary/90 font-semibold">
            71st BPSC Prelims · Set H
          </Badge>
          <Badge variant="secondary" className="text-xs">
            Part {setNumber} of {totalSets} (Q{startQ}–Q{endQ})
          </Badge>
          <Badge variant="outline" className="text-xs">
            {questions.length} Questions
          </Badge>
        </div>
        <QuestionActions analytics={analyticsBase} />
      </div>

      {/* Main 12-column grid matching /question-answer PublicQuestionView */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 min-w-0 space-y-4 sm:space-y-6">
          {/* Set Header Card */}
          <article className="rounded-none sm:rounded-2xl border-y border-x-0 sm:border border-border bg-card px-3.5 py-4 sm:p-6 space-y-3.5 sm:space-y-4 sm:shadow-xs">
            <div className="space-y-1.5">
              <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
                71st BPSC Prelims Solved — Set {setNumber} (Questions {startQ}–{endQ})
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Interactive MCQs with official BPSC final answer key, structured explanations, tables, diagrams, option-wise analysis, and exam traps.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border print:hidden">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleMode}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold text-foreground cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  <span>{expandAll ? "Self-Test Mode" : "Expand All Solutions"}</span>
                  {expandAll ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                <div className="inline-flex items-center gap-2 px-3 min-h-[40px] rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-900 dark:text-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>
                    Score: {stats.correct}/{stats.attempted}
                    {stats.attempted > 0 ? ` (${stats.accuracy}%)` : ""}
                  </span>
                  {stats.attempted > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setAnswers({})
                        trackAction("reset_all")
                      }}
                      title="Reset set score"
                      aria-label="Reset set score"
                      className="hover:opacity-75 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <Link
                href="/pyqs/71st-bpsc-prelims-solved"
                data-track="nav_click"
                data-track-item="full_paper"
                data-track-feature="qna"
                className="text-xs font-bold text-primary hover:underline"
              >
                View all 150 questions on one page →
              </Link>
            </div>
          </article>

          {/* 10 Question Cards */}
          <div className="space-y-3 sm:space-y-6">
            {questions.map((q) => (
              <SolvedQuestionCard
                key={q.number}
                question={q}
                forceExpanded={expandAll}
                selectedOption={answers[q.number]}
                onSelectOption={handleSelectOption}
                onResetOption={handleResetOption}
                analytics={analyticsBase}
              />
            ))}
          </div>

          {/* Recommended Test Series Promo Card (exact /question-answer format) */}
          {series && (
            <Link
              href={`/test-series/${series.slug}`}
              data-track="test_series_click"
              data-track-location="practice_set_mid"
              data-track-feature="qna"
              className="block rounded-none sm:rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 text-white px-4 py-5 sm:p-6 shadow-sm sm:shadow-md hover:shadow-lg transition-shadow print:hidden"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <p className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-white/20 rounded-full px-2.5 py-0.5">
                    <Zap className="h-3 w-3" aria-hidden="true" /> Recommended Test Series
                  </p>
                  <p className="text-base sm:text-lg font-black leading-snug">{series.title}</p>
                  <p className="text-xs text-white/85">
                    {series.totalTests} Total Tests · {series.freeTests} Free Tests · For BPSC aspirants
                  </p>
                </div>
                <span className="shrink-0 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-white text-indigo-700 text-sm font-black shadow-xs">
                  Start Now
                </span>
              </div>
            </Link>
          )}

          {/* Previous / Next Set Pagination */}
          <nav
            aria-label="Set pagination"
            className="flex items-center justify-between gap-3 px-3.5 sm:px-0 pt-2 print:hidden"
          >
            {prevSet ? (
              <Link
                href={`/question-answer/71st-bpsc-prelims/set-${prevSet}`}
                data-track="nav_click"
                data-track-item="prev_set"
                data-track-feature="qna"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-border bg-card hover:bg-muted text-xs sm:text-sm font-bold text-foreground transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Set {prevSet}</span>
              </Link>
            ) : (
              <span />
            )}

            <Link
              href="/question-answer"
              data-track="nav_click"
              data-track-item="all_qna"
              data-track-feature="qna"
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              All Q&amp;A
            </Link>

            {nextSet ? (
              <Link
                href={`/question-answer/71st-bpsc-prelims/set-${nextSet}`}
                data-track="nav_click"
                data-track-item="next_set"
                data-track-feature="qna"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Set {nextSet}</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href="/pyqs/71st-bpsc-prelims-solved"
                data-track="nav_click"
                data-track-item="full_paper"
                data-track-feature="qna"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Full 150 Q&amp;A</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </nav>
        </div>

        {/* Sidebar Column (exact /question-answer layout) */}
        <aside className="lg:col-span-4 min-w-0 space-y-6 print:hidden">
          <div className="lg:sticky lg:top-[76px] space-y-6">
            <PassBanner />

            {/* All 15 Sets Navigator */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" /> 71st BPSC — All 15 Sets
              </p>
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: totalSets }, (_, idx) => {
                  const n = idx + 1
                  const s = idx * 10 + 1
                  const e = s + 9
                  const active = n === setNumber
                  return (
                    <Link
                      key={n}
                      href={`/question-answer/71st-bpsc-prelims/set-${n}`}
                      data-track="nav_click"
                      data-track-item="set_jump"
                      data-track-feature="qna"
                      className={`rounded-xl border px-2 py-2 text-center transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground border-primary font-extrabold"
                          : "bg-background hover:bg-muted border-border text-foreground font-semibold"
                      }`}
                    >
                      <span className="block text-xs">Set {n}</span>
                      <span
                        className={`block text-[10px] ${
                          active ? "text-primary-foreground/85" : "text-muted-foreground"
                        }`}
                      >
                        Q{s}–{e}
                      </span>
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Exam Info Card */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Exam Info
              </p>
              <p className="text-sm text-foreground">
                Asked in <strong className="font-semibold">71st BPSC Prelims</strong> (2025 · Set H)
              </p>
              <p className="text-xs text-muted-foreground">
                This page: Set {setNumber} of {totalSets} · Questions {startQ}–{endQ}
              </p>
              <p className="text-[11px] text-muted-foreground pt-1">
                Official final answer key applied (Q44, Q50, Q121, Q136 marked deleted).
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
