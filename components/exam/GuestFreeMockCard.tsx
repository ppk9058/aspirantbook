"use client"

import { useState } from "react"
import { CheckCircle2, Play, RotateCcw, XCircle } from "lucide-react"
import { trackGaEvent } from "@/lib/analytics"
import { ShareBar } from "@/components/social/ShareBar"

export interface GuestMockQuestion {
  id: string
  subject: string
  question: string
  options: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
  explanation: string
}

interface GuestFreeMockCardProps {
  title: string
  questions: GuestMockQuestion[]
}

const LETTERS = ["A", "B", "C", "D"] as const

export default function GuestFreeMockCard({ title, questions }: GuestFreeMockCardProps) {
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [finished, setFinished] = useState(false)

  const current = questions[index]
  const selected = current ? answers[current.id] : undefined
  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  )

  const reset = () => {
    setAnswers({})
    setIndex(0)
    setFinished(false)
    setStarted(true)
  }

  return (
    <section
      aria-labelledby="guest-mock-heading"
      className="rounded-3xl border border-emerald-500/30 bg-card p-5 sm:p-7 shadow-sm space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center rounded-full bg-emerald-600/10 border border-emerald-600/30 px-3 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            No Login Required Before Q1
          </span>
          <h2 id="guest-mock-heading" className="text-lg sm:text-xl font-extrabold text-foreground">
            {title} — 1-Click Guest Free Mock
          </h2>
        </div>

        {!started && (
          <button
            type="button"
            onClick={() => {
              trackGaEvent("free_mock_start", { mock_title: title })
              setStarted(true)
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition-colors cursor-pointer"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Start Free Mock ({questions.length} Qs)</span>
          </button>
        )}
      </div>

      {!started ? (
        <p className="text-sm text-muted-foreground leading-relaxed">
          Experience our real bilingual Prelims question quality immediately. Zero registration wall — attempt {questions.length} curated questions right here with instant explanations and score summary.
        </p>
      ) : finished ? (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Mock Completed
              </p>
              <p className="text-2xl font-black text-foreground">
                Score: {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
              </p>
            </div>
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retake Free Mock</span>
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Want full 100–150 question timed CBT mocks with All-India Ranking and detailed analytics? Enroll in the full series below.
          </p>
          <div className="pt-2 border-t border-emerald-500/20">
            <ShareBar
              title={`${title} Free Mock`}
              shareText={`I scored ${score}/${questions.length} on the ${title} Free Mock — beat my score on AspirantBook!`}
              label="Challenge friends"
            />
          </div>
        </div>
      ) : current ? (
        <div className="space-y-4 rounded-2xl border border-border bg-background p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-muted-foreground">
            <span>
              Question {index + 1} of {questions.length}
            </span>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-foreground">
              {current.subject}
            </span>
          </div>

          <p className="text-sm sm:text-base font-bold text-foreground leading-relaxed">
            {current.question}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {LETTERS.map((letter, optIdx) => {
              const isChosen = selected === optIdx
              const isRight = optIdx === current.correctIndex
              const showResult = selected !== undefined

              let styleClass =
                "border-border bg-card text-foreground hover:border-primary/60"
              if (showResult && isRight) {
                styleClass =
                  "border-emerald-500 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200 font-semibold"
              } else if (showResult && isChosen && !isRight) {
                styleClass =
                  "border-rose-500 bg-rose-500/10 text-rose-950 dark:text-rose-200"
              }

              return (
                <button
                  key={letter}
                  type="button"
                  disabled={showResult}
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [current.id]: optIdx }))
                  }
                  className={`flex min-h-11 items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-black text-foreground mt-0.5">
                    {letter}
                  </span>
                  <span className="flex-1">{current.options[optIdx]}</span>
                  {showResult && isRight && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                  {showResult && isChosen && !isRight && (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  )}
                </button>
              )
            })}
          </div>

          {selected !== undefined && (
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 text-xs sm:text-sm text-foreground leading-relaxed">
              <strong>Explanation:</strong> {current.explanation}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="inline-flex min-h-11 items-center rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            {index < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setIndex((i) => i + 1)}
                className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground cursor-pointer"
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setFinished(true)}
                className="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                View Score Summary
              </button>
            )}
          </div>
        </div>
      ) : null}
    </section>
  )
}
