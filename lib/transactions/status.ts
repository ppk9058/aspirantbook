import type { TransactionProductType, TransactionStatus } from "@aspirantbook/shared"

/**
 * Pure status mapping for the merged transactions history.
 *
 * Kept free of Prisma imports so it can be unit-tested without a database.
 * Only three public statuses exist: SUCCESS, FAILED, PENDING.
 */

export function mapPaymentStatus(status: string | null | undefined): TransactionStatus {
  switch ((status || "").toUpperCase()) {
    case "COMPLETED":
    case "SUCCESS":
      return "SUCCESS"
    case "FAILED":
    case "REFUNDED":
      // A refunded payment is no longer an active purchase; we surface it in the
      // history as FAILED so it can never look like a completed sale.
      return "FAILED"
    case "PENDING":
    case "CREATED":
    case "PROCESSING":
      return "PENDING"
    default:
      return "PENDING"
  }
}

export function mapBookOrderStatus(status: string | null | undefined): TransactionStatus {
  switch ((status || "").toLowerCase()) {
    case "completed":
      return "SUCCESS"
    case "failed":
      return "FAILED"
    case "pending_payment":
    case "processing":
    case "pending":
      return "PENDING"
    default:
      return "PENDING"
  }
}

/**
 * Payments cover the Pass (no courseId) and video courses (courseId in metadata).
 * Test-series purchases currently reuse the Pass-shaped payment row, so they are
 * reported as Pass purchases rather than silently dropped.
 */
export function mapPaymentProduct(metadata: unknown): TransactionProductType {
  const meta = (metadata && typeof metadata === "object" ? metadata : {}) as Record<string, unknown>
  return meta.courseId ? "COURSE" : "PASS"
}

export function invoiceAvailable(status: TransactionStatus): boolean {
  return status === "SUCCESS"
}

/** Stable, URL-safe composite id used by the list and the invoice route. */
export function makeTransactionId(source: "payment" | "book" | "pyq", rawId: string): string {
  return `${source}:${rawId}`
}

export function parseTransactionId(
  id: string | null | undefined
): { source: "payment" | "book" | "pyq"; rawId: string } | null {
  if (!id) return null
  const separator = id.indexOf(":")
  if (separator <= 0) return null
  const source = id.slice(0, separator)
  const rawId = id.slice(separator + 1)
  if (!rawId) return null
  if (source !== "payment" && source !== "book" && source !== "pyq") return null
  return { source, rawId }
}
