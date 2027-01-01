export type CategoryOverride = {
  subject: string
  topic: string
  subTopic: string
}

export type CategoryOverrideMap = Record<string, CategoryOverride>

/**
 * Applies per-question category overrides (keyed by question number string) onto
 * a solved-paper document's questions array without mutating unrelated fields.
 * Used by both single-paper and queued-paper publish paths so edits reach EN+HI
 * R2 payloads identically.
 */
export function applyCategoryOverrides<
  T extends { number: number; subject?: string; topic?: string; subTopic?: string },
>(questions: T[], overrides: Record<string, Partial<CategoryOverride>>): T[] {
  return questions.map((q) => {
    const ov = overrides[String(q.number)]
    if (!ov || typeof ov !== "object") return q
    const next = { ...q }
    if (typeof ov.subject === "string") {
      const v = ov.subject.trim()
      if (v) next.subject = v
      else delete next.subject
    }
    if (typeof ov.topic === "string") {
      const v = ov.topic.trim()
      if (v) next.topic = v
      else delete next.topic
    }
    if (typeof ov.subTopic === "string") {
      const v = ov.subTopic.trim()
      if (v) next.subTopic = v
      else delete next.subTopic
    }
    return next
  })
}

/**
 * Immutable queue helper: updates categoryOverrides ONLY for the specified
 * queued item ID, leaving every other item's overrides untouched.
 */
export function updateQueuedItemOverride<
  T extends { id: string; categoryOverrides?: CategoryOverrideMap },
>(
  items: T[],
  itemId: string,
  questionNumber: number,
  override: CategoryOverride
): T[] {
  return items.map((item) => {
    if (item.id !== itemId) return item
    return {
      ...item,
      categoryOverrides: {
        ...(item.categoryOverrides || {}),
        [String(questionNumber)]: override,
      },
    }
  })
}
