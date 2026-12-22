"use client"

import React from "react"
import { useGoal } from "@/components/providers/GoalProvider"
import GoalIcon from "@/components/layout/GoalIcon"
import { formatActiveGoalLabel } from "@/lib/goals/active-goal-label"

interface StudentPageHeaderProps {
    title: string
    subtitle?: string
    showGoal?: boolean
}

export default function StudentPageHeader({
    title,
    subtitle,
    showGoal = true,
}: StudentPageHeaderProps) {
    const { selectedGoal, selectedGoals, isLoaded, openGoalModal } = useGoal()

    return (
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <h1 className="text-[22px] leading-[28px] font-bold tracking-tight text-foreground sm:text-3xl">
                        {title}
                    </h1>
                    {subtitle ? (
                        <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground sm:text-sm line-clamp-2">
                            {subtitle}
                        </p>
                    ) : null}
                </div>

                {showGoal ? (
                    isLoaded ? (
                        <div className="flex w-full min-w-0 items-center gap-3 rounded-xl border border-border bg-muted/40 p-2.5 sm:w-auto sm:max-w-sm">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                                <GoalIcon name={selectedGoal.icon} className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-foreground">
                                    {formatActiveGoalLabel(selectedGoals)}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                    Active goal
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={openGoalModal}
                                aria-label="Change exam goal"
                                className="min-h-[44px] shrink-0 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-[36px]"
                            >
                                Change goal
                            </button>
                        </div>
                    ) : (
                        <div
                            className="flex w-full animate-pulse items-center gap-3 rounded-xl border border-blue-200 bg-white p-3 shadow-2xs sm:w-auto sm:min-w-[230px] dark:border-blue-900 dark:bg-slate-900"
                            aria-label="Loading goal"
                        >
                            <div className="h-9 w-9 shrink-0 rounded-lg bg-blue-100 dark:bg-slate-800" />
                            <div className="flex-1 space-y-2">
                                <div className="h-3 w-24 rounded bg-blue-100 dark:bg-slate-800" />
                                <div className="h-2.5 w-32 rounded bg-blue-100 dark:bg-slate-800" />
                            </div>
                        </div>
                    )
                ) : null}
            </div>
        </div>
    )
}
