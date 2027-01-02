/**
 * Helpers for clean tutorial SEO descriptions and server-side heading extraction
 * so search engines can index module topics outside the sandboxed iframe.
 */

export interface ExtractedHeading {
    level: 2 | 3
    text: string
    id?: string
}

function decodeHtmlEntities(input: string): string {
    return input
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&nbsp;/gi, " ")
        .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
}

function unwrapHtmlFromLessonContent(content?: string | null): string {
    if (!content) return ""
    const trimmed = content.trim()
    if (!trimmed) return ""

    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
            const parsed = JSON.parse(trimmed)
            const blocks: any[] = Array.isArray(parsed)
                ? parsed
                : Array.isArray(parsed?.blocks)
                ? parsed.blocks
                : []
            return blocks
                .map((b) => {
                    if (typeof b === "string") return b
                    if (b && typeof b === "object") {
                        return b.x || b.html || b.content || ""
                    }
                    return ""
                })
                .filter(Boolean)
                .join("\n")
        } catch {
            return trimmed
        }
    }
    return trimmed
}

/**
 * Extracts visible h2/h3 headings from lesson HTML content (server-side).
 * Strips script/style tags first and deduplicates headings.
 */
export function extractModuleHeadings(
    content?: string | null,
    limit = 20
): ExtractedHeading[] {
    const rawHtml = unwrapHtmlFromLessonContent(content)
    if (!rawHtml) return []

    const withoutScripts = rawHtml
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")

    const headingRegex = /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi
    const seen = new Set<string>()
    const results: ExtractedHeading[] = []

    let match: RegExpExecArray | null
    while ((match = headingRegex.exec(withoutScripts)) !== null && results.length < limit) {
        const level = Number(match[1]) === 3 ? 3 : 2
        const attrs = match[2] || ""
        const inner = match[3] || ""
        const text = decodeHtmlEntities(inner.replace(/<[^>]+>/g, " "))
            .replace(/\s+/g, " ")
            .trim()

        if (!text || text.length < 2 || text.length > 120) continue
        const key = text.toLowerCase()
        if (seen.has(key)) continue
        seen.add(key)

        const idMatch = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i)
        results.push({
            level,
            text,
            ...(idMatch?.[1] ? { id: idMatch[1] } : {}),
        })
    }

    return results
}

/**
 * Produces a clean meta description truncated at a sentence boundary near
 * `maxChars` (default 155), stripping scrape artifacts and redundant whitespace.
 */
export function cleanTutorialMetaDescription(
    raw?: string | null,
    fallbackTitle?: string,
    maxChars = 155
): string {
    const base = decodeHtmlEntities(String(raw || ""))
        .replace(/<[^>]+>/g, " ")
        .replace(/<[A-Za-z][A-Za-z0-9]*\s*\/>/g, " ")
        .replace(/\b(Drag the slider or press Play\.?|Every card carries its component name\.?|Light\s+Sepia\s+Dark|Rosera\s+Rich\s+Curriculum)\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim()

    if (!base) {
        return fallbackTitle
            ? `Read ${fallbackTitle} on AspirantBook with interactive diagrams, structured notes, and practice quizzes.`
            : "Interactive study notes with diagrams, structured explanations, and practice quizzes on AspirantBook."
    }

    if (base.length <= maxChars) return base

    const slice = base.slice(0, maxChars)
    const sentenceEnd = Math.max(
        slice.lastIndexOf(". "),
        slice.lastIndexOf("! "),
        slice.lastIndexOf("? ")
    )
    if (sentenceEnd >= Math.floor(maxChars * 0.5)) {
        return slice.slice(0, sentenceEnd + 1).trim()
    }

    const lastSpace = slice.lastIndexOf(" ")
    if (lastSpace >= Math.floor(maxChars * 0.6)) {
        return `${slice.slice(0, lastSpace).replace(/[,;:\-–—]+$/, "").trim()}...`
    }

    return `${slice.trim()}...`
}

/**
 * Estimates reading time in minutes from lesson content.
 */
export function estimateReadMinutes(content?: string | null): number {
    const rawHtml = unwrapHtmlFromLessonContent(content)
    const plain = rawHtml
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    if (!plain) return 1
    const words = plain.split(" ").filter(Boolean).length
    return Math.max(1, Math.round(words / 220))
}
