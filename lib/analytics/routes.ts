export type FeatureName =
  | "home"
  | "elimination_techniques"
  | "books"
  | "courses"
  | "tests"
  | "pyqs"
  | "current_affairs_quizzes"
  | "tutorials"
  | "pass"
  | "dashboard"
  | "qna"
  | "coding_practice"
  | "profile"
  | "other"

export const SENSITIVE_PATH_PREFIXES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/checkout",
  "/transactions",
  "/admin",
  "/api",
] as const

export function stripQueryAndHash(urlOrPath: string): string {
  if (!urlOrPath || typeof urlOrPath !== "string") return "/"
  const withoutHash = urlOrPath.split("#")[0] || ""
  const withoutQuery = withoutHash.split("?")[0] || ""
  if (!withoutQuery) return "/"
  return withoutQuery.startsWith("/") ? withoutQuery : `/${withoutQuery}`
}

export function isSensitivePath(urlOrPath: string): boolean {
  const pathname = stripQueryAndHash(urlOrPath)
  const normalized = pathname.length > 1 && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname

  return SENSITIVE_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  )
}

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function mapPathToFeature(urlOrPath: string): FeatureName {
  const pathname = stripQueryAndHash(urlOrPath)

  if (pathname === "/") return "home"
  if (matchesPrefix(pathname, "/iet")) return "elimination_techniques"
  if (matchesPrefix(pathname, "/books")) return "books"
  if (
    matchesPrefix(pathname, "/courses") ||
    matchesPrefix(pathname, "/learn") ||
    matchesPrefix(pathname, "/my-learning")
  ) {
    return "courses"
  }
  if (
    matchesPrefix(pathname, "/test-series") ||
    matchesPrefix(pathname, "/tests") ||
    matchesPrefix(pathname, "/my-tests") ||
    matchesPrefix(pathname, "/assessments") ||
    matchesPrefix(pathname, "/test-execution")
  ) {
    return "tests"
  }
  if (matchesPrefix(pathname, "/pyqs") || matchesPrefix(pathname, "/pyq")) {
    return "pyqs"
  }
  if (
    matchesPrefix(pathname, "/current-affairs-quizzes") ||
    matchesPrefix(pathname, "/current-affairs")
  ) {
    return "current_affairs_quizzes"
  }
  if (matchesPrefix(pathname, "/tutorials")) return "tutorials"
  if (
    matchesPrefix(pathname, "/pricing") ||
    matchesPrefix(pathname, "/subscription") ||
    matchesPrefix(pathname, "/pass")
  ) {
    return "pass"
  }
  if (matchesPrefix(pathname, "/dashboard")) return "dashboard"
  if (
    matchesPrefix(pathname, "/ask") ||
    matchesPrefix(pathname, "/question-answer") ||
    matchesPrefix(pathname, "/doubts")
  ) {
    return "qna"
  }
  if (
    matchesPrefix(pathname, "/practice") ||
    matchesPrefix(pathname, "/code-along") ||
    matchesPrefix(pathname, "/projects")
  ) {
    return "coding_practice"
  }
  if (matchesPrefix(pathname, "/profile") || matchesPrefix(pathname, "/settings")) {
    return "profile"
  }

  return "other"
}
