"use client"

import React from "react"
import { Plus, Check, Target, X } from "lucide-react"
import { useGoal, Goal } from "@/components/providers/GoalProvider"
import GoalIcon from "@/components/layout/GoalIcon"

interface GoalSelectorBarProps {
    title?: string
    subtitle?: string
    className?: string
    compact?: boolean
}

export function GoalSelectorBar({
    title = "Your Target Exams & Goals",
    subtitle = "Showing curated tests, courses, tutorials, and previous year papers matching your active targets",
    className = "",
    compact = false,
}: GoalSelectorBarProps) {
    const {
        selectedGoals,
        selectedGoalIds,
        allGoalsConfig,
        openGoalModal,
        toggleGoal,
        isLoaded,
    } = useGoal()

    if (!isLoaded) return null

    if (compact) {
        return (
            <div
                data-testid="shared-goal-selector-bar"
                className={`bg-card border border-border rounded-2xl py-2 px-3 shadow-xs flex flex-wrap items-center justify-between gap-2 min-h-[48px] ${className}`}
            >
                <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                    <span className="text-xs font-bold text-muted-foreground shrink-0">
                        {title}:
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        {selectedGoals.map((g) => (
                            <span
                                key={g.id}
                                aria-label={`Active exam target: ${g.name}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold bg-accent text-accent-foreground border border-primary/20 dark:border-primary/30 break-words"
                            >
                                <GoalIcon name={g.icon} className="w-3.5 h-3.5 shrink-0" />
                                <span className="leading-snug">{g.name}</span>
                                {selectedGoalIds.length > 1 && (
                                    <button
                                        type="button"
                                        data-remove-goal={g.id}
                                        onClick={() => toggleGoal(g)}
                                        className="text-primary/70 hover:text-destructive transition-colors ml-0.5 p-1 -mr-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        title={`Remove ${g.name}`}
                                        aria-label={`Remove ${g.name}`}
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </span>
                        ))}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={openGoalModal}
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl bg-card hover:bg-muted text-primary border border-border text-xs font-semibold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label="Add or switch exam targets"
                >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span>Add exam target</span>
                </button>
            </div>
        )
    }

    return (
        <div
            data-testid="shared-goal-selector-bar"
            className={`bg-card border border-border rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3 ${className}`}
        >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-accent text-primary flex items-center justify-center shrink-0">
                        <Target className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-sm font-bold text-foreground leading-snug">
                            {title}
                        </h3>
                        <p className="text-xs text-muted-foreground leading-snug">
                            {subtitle}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={openGoalModal}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl bg-card hover:bg-muted text-primary border border-border text-xs font-semibold transition-colors self-start sm:self-auto shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label="Add or switch exam targets"
                >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span>Add exam target</span>
                </button>
            </div>

            {/* Active Target Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {selectedGoals.map((g) => (
                    <span
                        key={g.id}
                        aria-label={`Active exam target: ${g.name}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-accent text-accent-foreground border border-primary/20 dark:border-primary/30"
                    >
                        <GoalIcon name={g.icon} className="w-3.5 h-3.5 shrink-0" />
                        <span className="leading-snug">{g.name}</span>
                        {selectedGoalIds.length > 1 && (
                            <button
                                type="button"
                                data-remove-goal={g.id}
                                onClick={() => toggleGoal(g)}
                                className="text-primary/70 hover:text-destructive transition-colors ml-0.5 p-1 -mr-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                title={`Remove ${g.name}`}
                                aria-label={`Remove ${g.name}`}
                            >
                                <X className="w-3 h-3" />
                            </button>
                        )}
                    </span>
                ))}
            </div>
        </div>
    )
}
