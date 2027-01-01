import bpscTaxonomy from "./bpsc.json"

export interface ExamTaxonomyTopic {
  slug: string
  name: string
}

export interface ExamTaxonomySubject {
  slug: string
  name: string
  /** Uses "subTopic" only for subjects like Current Affairs and Maths & Reasoning. */
  chipField: "topic" | "subTopic"
  topics: ExamTaxonomyTopic[]
}

export interface ExamTaxonomy {
  exam: string
  examName: string
  subjects: ExamTaxonomySubject[]
}

const TAXONOMY_REGISTRY: Record<string, ExamTaxonomy> = {
  bpsc: bpscTaxonomy as ExamTaxonomy,
}

export function slugifyTaxonomyName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** Returns the data-driven taxonomy for an exam slug, or null if none is configured yet. */
export function getExamTaxonomy(examSlug: string): ExamTaxonomy | null {
  return TAXONOMY_REGISTRY[examSlug.trim().toLowerCase()] ?? null
}

export interface TaxonomyValidationResult {
  valid: boolean
  unknownSubject: boolean
  unknownTopic: boolean
  message?: string
}

/**
 * Validates a question's (subject, topic) against the exam taxonomy.
 * Blank / "Uncategorised" values are allowed (never forced), while any other
 * value not present in the exam taxonomy is flagged for admin preview review.
 */
export function validateQuestionTaxonomy(
  examSlug: string,
  input: { subject?: string; topic?: string; subTopic?: string }
): TaxonomyValidationResult {
  const subject = input.subject?.trim() || ""
  const topic = input.topic?.trim() || ""
  if (!subject || subject.toLowerCase() === "uncategorised") {
    return { valid: true, unknownSubject: false, unknownTopic: false }
  }
  const taxonomy = getExamTaxonomy(examSlug)
  if (!taxonomy) {
    return { valid: true, unknownSubject: false, unknownTopic: false }
  }
  const matchedSubject = taxonomy.subjects.find(
    (s) => s.name.toLowerCase() === subject.toLowerCase() || s.slug === slugifyTaxonomyName(subject)
  )
  if (!matchedSubject) {
    return {
      valid: false,
      unknownSubject: true,
      unknownTopic: Boolean(topic),
      message: `Unknown subject "${subject}" for ${taxonomy.examName}.`,
    }
  }
  if (!topic || matchedSubject.chipField === "subTopic") {
    return { valid: true, unknownSubject: false, unknownTopic: false }
  }
  const matchedTopic = matchedSubject.topics.find(
    (t) => t.name.toLowerCase() === topic.toLowerCase() || t.slug === slugifyTaxonomyName(topic)
  )
  if (!matchedTopic) {
    return {
      valid: false,
      unknownSubject: false,
      unknownTopic: true,
      message: `Unknown topic "${topic}" under "${matchedSubject.name}".`,
    }
  }
  return { valid: true, unknownSubject: false, unknownTopic: false }
}
