"use client"

import {
    CalendarCheck,
    BookOpenCheck,
    History,
    FileText,
    Lightbulb,
    Target,
    MonitorSmartphone,
    Trophy,
    type LucideIcon,
} from "lucide-react"
import { parseWhyThisSeries } from "@/lib/test-series/why-this-series"

const DEFAULT_ICONS: LucideIcon[] = [
    CalendarCheck,
    BookOpenCheck,
    History,
    FileText,
    Lightbulb,
    Target,
    MonitorSmartphone,
    Trophy,
]

function pickCardIcon(title: string, index: number): LucideIcon {
    const t = title.toLowerCase()
    if (/test|schedule|phase|testing/.test(t)) return CalendarCheck
    if (/syllabus|coverage/.test(t)) return BookOpenCheck
    if (/pyq|previous/.test(t)) return History
    if (/question|pool/.test(t)) return FileText
    if (/solution|learn|concept/.test(t)) return Lightbulb
    if (/accuracy|strategy|attempt/.test(t)) return Target
    if (/online|offline|access|real exam/.test(t)) return MonitorSmartphone
    if (/rank|leaderboard|compet/.test(t)) return Trophy
    return DEFAULT_ICONS[index % DEFAULT_ICONS.length]
}

interface WhyChooseGridProps {
    whyThisSeries: string
}

export function WhyChooseGrid({ whyThisSeries }: WhyChooseGridProps) {
    const parsed = parseWhyThisSeries(whyThisSeries)

    if (!parsed.isCardGrid) {
        return (
            <div className="p-4 rounded-2xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-100/60 dark:border-amber-900/40 text-xs sm:text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-line">
                {whyThisSeries}
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {parsed.intro.length > 0 && (
                <div className="space-y-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {parsed.intro.map((paragraph, idx) => (
                        <p key={idx} className="whitespace-pre-line">
                            {paragraph}
                        </p>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {parsed.cards.map((card, idx) => {
                    const Icon = pickCardIcon(card.title, idx)
                    return (
                        <div
                            key={idx}
                            className="bg-white dark:bg-[#05192D] rounded-2xl border border-gray-200 dark:border-gray-800 border-t-2 border-t-[#1448d8] dark:border-t-[#38bdf8] p-4 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all flex flex-col gap-3"
                        >
                            <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#1448d8] dark:text-blue-400 flex items-center justify-center shrink-0">
                                <Icon className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <div className="space-y-1.5">
                                <h4 className="text-sm font-bold text-gray-900 dark:text-white leading-snug">
                                    {card.title}
                                </h4>
                                {card.description && (
                                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                                        {card.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {parsed.outro.length > 0 && (
                <div className="space-y-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {parsed.outro.map((paragraph, idx) => (
                        <p key={idx} className="whitespace-pre-line">
                            {paragraph}
                        </p>
                    ))}
                </div>
            )}
        </div>
    )
}
