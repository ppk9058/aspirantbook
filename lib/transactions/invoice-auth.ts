/**
 * Invoice access rule.
 *
 * An invoice belongs to exactly one account. Only that account may open it, and
 * guests never can. The rule is a pure function so both the route and the
 * regression test share a single definition.
 */
export function canAccessInvoice(
  ownerId: string | null | undefined,
  viewerId: string | null | undefined
): boolean {
  if (!ownerId || !viewerId) return false
  return ownerId === viewerId
}
