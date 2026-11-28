/**
 * Shared DTO for GET /api/transactions.
 *
 * One normalised row per paid transaction, regardless of product type. The web
 * page and the Expo screen render the exact same shape.
 */

export type TransactionProductType =
  | "PASS"
  | "COURSE"
  | "TEST_SERIES"
  | "BATCH"
  | "PYQ"
  | "BOOK";

export type TransactionStatus = "SUCCESS" | "FAILED" | "PENDING";

export interface TransactionDto {
  /**
   * Composite id: `${source}:${rawId}` (source = payment | book | pyq).
   * Stable across requests and used by the invoice route.
   */
  id: string;
  productType: TransactionProductType;
  title: string;
  /** ISO timestamp of when the order was placed. */
  orderedAt: string;
  /** Price before any discount. */
  originalAmount: number;
  /** Coupon / offer discount. Zero when none. */
  discountAmount: number;
  /** Amount actually paid. */
  paidAmount: number;
  currency: "INR";
  status: TransactionStatus;
  /** True only for SUCCESS rows. */
  invoiceAvailable: boolean;
  /** In-app destination for a successful purchase (null when not applicable). */
  openUrl: string | null;
}

export interface TransactionListDto {
  items: TransactionDto[];
  nextCursor: string | null;
}

export const TRANSACTION_PRODUCT_LABELS: Record<TransactionProductType, string> = {
  PASS: "Pass",
  COURSE: "Video course",
  TEST_SERIES: "Test series",
  BATCH: "Batch",
  PYQ: "PYQ paper",
  BOOK: "Book",
};

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  SUCCESS: "Success",
  FAILED: "Failed",
  PENDING: "Pending",
};
