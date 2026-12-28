/**
 * Canonical URL path builders and slug generators
 * Shared by Native Next.js routes (Phase 4A) and Cloudflare ZIP export (Phase 4B).
 */

/**
 * Normalizes any text to a clean lowercase ASCII slug.
 * Non-alphanumeric characters (including slashes like RAS/RTS) become hyphens.
 */
export function slugify(text: string): string {
  if (!text) return ""
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function unslugify(slug: string): string {
  if (!slug) return ""
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

/**
 * Resolves a canonical DB label (e.g. "RAS/RTS", "UDA/LDA", "UPRO/ARO", "UPRO/RRO")
 * from a URL slug by comparing slugify(candidate) === slugify(slug).
 * Returns null if no candidate matches.
 */
export function matchValueBySlug(
  candidates: Iterable<string | null | undefined>,
  slug: string
): string | null {
  const target = slugify(slug)
  if (!target) return null
  for (const candidate of candidates) {
    if (candidate && slugify(candidate) === target) {
      return candidate
    }
  }
  return null
}

/**
 * Parses a BPSC practice-set route segment such as "set-1" or "set-01".
 * Returns isCanonical=false when the segment has leading zeros or non-lowercase casing
 * so callers can 308-redirect to the canonical "/set-{setNumber}" URL.
 */
export function parseBpscSetSlug(
  raw: string,
  totalSets: number
): { setNumber: number; isCanonical: boolean } | null {
  const trimmed = raw.trim()
  const m = /^set-(\d+)$/i.exec(trimmed)
  if (!m) return null
  const setNumber = Number(m[1])
  if (!Number.isInteger(setNumber) || setNumber < 1 || setNumber > totalSets) {
    return null
  }
  return {
    setNumber,
    isCanonical: trimmed === `set-${setNumber}` && raw === trimmed,
  }
}

/**
 * Builds the canonical question URL path.
 *
 * Pattern:
 * - English: /question-answer/{exam}/{subject}/{questionSlug}
 * - Hindi:   /question-answer/hi/{exam}/{subject}/{questionSlug}
 *
 * When exam is empty, uses "general".
 */
export function qaPath(
  lang: "en" | "hi",
  exam: string | undefined | null,
  subject: string | undefined | null,
  questionSlug: string
): string {
  const prefix = lang === "hi" ? "/question-answer/hi" : "/question-answer"
  const examSegment = slugify(exam || "") || "general"
  const subSegment = slugify(subject || "") || "general"
  const qSlug = slugify(questionSlug) || "question"

  return `${prefix}/${examSegment}/${subSegment}/${qSlug}`
}

/**
 * Generates an English stem slug for a question.
 */
export function makeStemSlug(englishText: string, maxLen = 60): string {
  const clean = slugify(englishText || "")
  if (clean.length <= maxLen) return clean
  let cut = clean.slice(0, maxLen)
  const lastHyphen = cut.lastIndexOf("-")
  if (lastHyphen > 20) cut = cut.slice(0, lastHyphen)
  return cut.replace(/-+$/, "")
}

/**
 * Builds the full question slug combining shortId and stem:
 * e.g. "a1b2c3d4-where-did-revolt-of-1857-start"
 * If no English stem is available, falls back to "q-{shortId}".
 */
export function makeQuestionSlug(shortId: string, englishText?: string): string {
  const stem = englishText ? makeStemSlug(englishText) : ""
  if (stem) {
    return `${shortId}-${stem}`
  }
  return `q-${shortId}`
}

/**
 * Extracts shortId from a question slug (matches 8 alphanumeric chars at start, or q-{shortId}).
 */
export function extractShortIdFromSlug(slug: string): string | null {
  if (!slug) return null
  const m = slug.match(/^(?:q-)?([a-z0-9]{8})(?:-.*)?$/i)
  return m ? m[1].toLowerCase() : null
}

// Hub path builders
export function homeHubPath(lang: "en" | "hi" = "en"): string {
  return lang === "hi" ? "/question-answer/hi" : "/question-answer"
}

export function examHubPath(first: string, second?: string): string {
  let exam = first
  let lang: "en" | "hi" = "en"
  if (first === "en" || first === "hi") {
    lang = first
    exam = second || ""
  } else if (second === "en" || second === "hi") {
    lang = second
  }
  const base = homeHubPath(lang)
  return `${base}/${slugify(exam) || "general"}`
}

export function yearHubPath(first: string, second: string | number, third?: string): string {
  let lang: "en" | "hi" = "en"
  let exam = first
  let year = second
  if (first === "en" || first === "hi") {
    lang = first
    exam = String(second)
    year = third || ""
  } else if (third === "en" || third === "hi") {
    lang = third
  }
  const base = examHubPath(exam, lang)
  return `${base}/${year}`
}

export function subjectHubPath(first: string, second: string, third?: string): string {
  let lang: "en" | "hi" = "en"
  let exam = first
  let subject = second
  if (first === "en" || first === "hi") {
    lang = first
    exam = second
    subject = third || ""
  } else if (third === "en" || third === "hi") {
    lang = third
  }
  const base = examHubPath(exam, lang)
  return `${base}/${slugify(subject) || "general"}`
}

export function topicHubPath(
  first: string,
  second: string,
  third: string,
  fourth?: string
): string {
  let lang: "en" | "hi" = "en"
  let exam = first
  let subject = second
  let topic = third
  if (first === "en" || first === "hi") {
    lang = first
    exam = second
    subject = third
    topic = fourth || ""
  } else if (fourth === "en" || fourth === "hi") {
    lang = fourth
  }
  const base = subjectHubPath(exam, subject, lang)
  return `${base}/topic/${slugify(topic) || "general"}`
}
