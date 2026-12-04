"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"
import { truncateToNonEmptyLines } from "@/lib/utils/text-truncation"

export { truncateToNonEmptyLines }

interface ExpandableTextProps {
    text: string
    maxLines?: number
    className?: string
    fadeClassName?: string
    buttonClassName?: string
}

export function ExpandableText({
    text,
    maxLines = 5,
    className = "",
    fadeClassName = "from-sky-50/95 dark:from-[#0a233d]/95",
    buttonClassName = "",
}: ExpandableTextProps) {
    const [expanded, setExpanded] = useState(false)
    const { preview, isTruncated } = truncateToNonEmptyLines(text, maxLines)

    return (
        <div>
            <div className="relative">
                <div className={`whitespace-pre-line ${className}`}>
                    {expanded || !isTruncated ? text : preview}
                </div>
                {isTruncated && !expanded && (
                    <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t ${fadeClassName} to-transparent`}
                    />
                )}
            </div>

            {isTruncated && (
                <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((prev) => !prev)}
                    className={`mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#1448d8] dark:text-sky-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1448d8] rounded-md py-1 px-1 cursor-pointer ${buttonClassName}`}
                >
                    <span>{expanded ? "See less" : "See more"}</span>
                    {expanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                </button>
            )}
        </div>
    )
}
