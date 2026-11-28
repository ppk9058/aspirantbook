import { describe, it } from "node:test"
import assert from "node:assert/strict"

import {
  invoiceAvailable,
  makeTransactionId,
  mapBookOrderStatus,
  mapPaymentProduct,
  mapPaymentStatus,
  parseTransactionId,
} from "@/lib/transactions/status"

describe("transactions: status mapping", () => {
  it("maps every payment status to exactly one public status", () => {
    assert.equal(mapPaymentStatus("COMPLETED"), "SUCCESS")
    assert.equal(mapPaymentStatus("completed"), "SUCCESS")
    assert.equal(mapPaymentStatus("PENDING"), "PENDING")
    assert.equal(mapPaymentStatus("FAILED"), "FAILED")
    // A refund is not an active purchase, so it can never read as SUCCESS.
    assert.equal(mapPaymentStatus("REFUNDED"), "FAILED")
    assert.equal(mapPaymentStatus(null), "PENDING")
    assert.equal(mapPaymentStatus("something-new"), "PENDING")
  })

  it("maps bookstore statuses case-insensitively", () => {
    assert.equal(mapBookOrderStatus("completed"), "SUCCESS")
    assert.equal(mapBookOrderStatus("COMPLETED"), "SUCCESS")
    assert.equal(mapBookOrderStatus("failed"), "FAILED")
    assert.equal(mapBookOrderStatus("pending_payment"), "PENDING")
    assert.equal(mapBookOrderStatus("PROCESSING"), "PENDING")
    assert.equal(mapBookOrderStatus(undefined), "PENDING")
  })

  it("classifies payments as COURSE only when metadata carries a courseId", () => {
    assert.equal(mapPaymentProduct({ courseId: "course_1" }), "COURSE")
    assert.equal(mapPaymentProduct({ plan: "YEARLY" }), "PASS")
    assert.equal(mapPaymentProduct(null), "PASS")
    assert.equal(mapPaymentProduct("not-json"), "PASS")
  })

  it("exposes an invoice only for successful transactions", () => {
    assert.equal(invoiceAvailable("SUCCESS"), true)
    assert.equal(invoiceAvailable("PENDING"), false)
    assert.equal(invoiceAvailable("FAILED"), false)
  })

  it("builds and parses stable composite ids", () => {
    const id = makeTransactionId("payment", "pay_123")
    assert.equal(id, "payment:pay_123")
    assert.deepEqual(parseTransactionId(id), { source: "payment", rawId: "pay_123" })
    assert.deepEqual(parseTransactionId("book:ord-1"), { source: "book", rawId: "ord-1" })
    assert.deepEqual(parseTransactionId("pyq:unlock-1"), { source: "pyq", rawId: "unlock-1" })
    assert.equal(parseTransactionId("payment:"), null)
    assert.equal(parseTransactionId("unknown:1"), null)
    assert.equal(parseTransactionId("no-separator"), null)
    assert.equal(parseTransactionId(null), null)
  })
})
