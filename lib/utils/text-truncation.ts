export interface TruncatedTextResult {
    preview: string
    isTruncated: boolean
    totalNonEmptyLines: number
}

/**
 * Truncate plain text to at most `maxNonEmptyLines` non-empty lines,
 * preserving blank-line spacing inside the shown portion.
 */
export function truncateToNonEmptyLines(
    text: string | null | undefined,
    maxNonEmptyLines = 5
): TruncatedTextResult {
    if (!text || !text.trim()) {
        return { preview: "", isTruncated: false, totalNonEmptyLines: 0 }
    }

    const lines = text.split(/\r?\n/)
    let nonEmptyCount = 0
    let lastIncludedIndex = -1

    for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim().length > 0) {
            nonEmptyCount++
            if (nonEmptyCount <= maxNonEmptyLines) {
                lastIncludedIndex = i
            }
        }
    }

    if (nonEmptyCount <= maxNonEmptyLines) {
        return {
            preview: text,
            isTruncated: false,
            totalNonEmptyLines: nonEmptyCount,
        }
    }

    return {
        preview: lines.slice(0, lastIncludedIndex + 1).join("\n"),
        isTruncated: true,
        totalNonEmptyLines: nonEmptyCount,
    }
}
