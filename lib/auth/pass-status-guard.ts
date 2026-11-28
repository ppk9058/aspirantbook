/**
 * Pure guard for the Pass entitlement request.
 *
 * `GET /api/pass-status` requires a session and answers 401 for guests, so the
 * browser must not call it before the user is authenticated. Kept free of React
 * imports so the "no request for guests" rule can be tested directly.
 */
export function shouldFetchPassStatus(
  sessionStatus: "loading" | "authenticated" | "unauthenticated" | string,
  userId: string | null | undefined
): boolean {
  return sessionStatus === "authenticated" && Boolean(userId)
}
