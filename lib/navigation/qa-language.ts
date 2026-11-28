/**
 * Language switch URL builder for the Question & Answer module.
 *
 * Hindi lives under `/question-answer/hi/...`, so the only transformation is
 * adding/removing that one segment. Query parameters (exam/year/subject/topic
 * filters and pagination) are preserved so the learner stays on the same topic.
 */
export function qaLanguageHref(
  pathname: string,
  lang: "en" | "hi",
  search?: string | null
): string {
  const query = search ? `?${search.replace(/^\?/, "")}` : ""
  const path = pathname || "/question-answer"

  if (lang === "hi") {
    if (path === "/question-answer") return `/question-answer/hi${query}`
    if (path.startsWith("/question-answer/hi")) return `${path}${query}`
    return `/question-answer/hi${query}`
  }

  if (path.startsWith("/question-answer/hi")) {
    const rest = path.slice("/question-answer/hi".length)
    return `/question-answer${rest || ""}${query}`
  }

  return `${path}${query}`
}
