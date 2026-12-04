export interface WhyChooseCard {
    title: string
    description: string
}

export interface ParsedWhyThisSeries {
    intro: string[]
    cards: WhyChooseCard[]
    outro: string[]
    isCardGrid: boolean
}

const NUMBERED_LINE_RE = /^\s*\d+[.)]\s+/

/**
 * Parse plain-text `whyThisSeries` into intro paragraphs, numbered feature cards,
 * and outro paragraphs. Falls back to plain text if fewer than 2 cards are found.
 */
export function parseWhyThisSeries(raw: string | null | undefined): ParsedWhyThisSeries {
    if (!raw || !raw.trim()) {
        return { intro: [], cards: [], outro: [], isCardGrid: false }
    }

    const blocks = raw
        .trim()
        .split(/\r?\n\s*\r?\n+/)
        .map((b) => b.trim())
        .filter(Boolean)

    const intro: string[] = []
    const cards: WhyChooseCard[] = []
    const outro: string[] = []

    for (const block of blocks) {
        const lines = block.split(/\r?\n/)
        const firstLine = lines[0] ?? ""

        if (NUMBERED_LINE_RE.test(firstLine)) {
            const title = firstLine.replace(NUMBERED_LINE_RE, "").trim()
            const description = lines
                .slice(1)
                .map((l) => l.trim())
                .filter(Boolean)
                .join(" ")
            cards.push({ title, description })
        } else if (cards.length === 0) {
            intro.push(block)
        } else {
            outro.push(block)
        }
    }

    return {
        intro,
        cards,
        outro,
        isCardGrid: cards.length >= 2,
    }
}
