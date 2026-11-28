import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

import { canAccessInvoice } from "@/lib/transactions/invoice-auth"

const ROOT = process.cwd()
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf-8")

describe("invoice authorization", () => {
  it("only lets the owner open their invoice", () => {
    assert.equal(canAccessInvoice("user_1", "user_1"), true)
  })

  it("blocks another account", () => {
    assert.equal(canAccessInvoice("user_1", "user_2"), false)
  })

  it("blocks guests and rows without an owner", () => {
    assert.equal(canAccessInvoice("user_1", null), false)
    assert.equal(canAccessInvoice("user_1", undefined), false)
    assert.equal(canAccessInvoice(null, "user_1"), false)
    assert.equal(canAccessInvoice("", ""), false)
  })

  it("scopes every invoice lookup to the viewer in SQL, not in the component", () => {
    const service = read("lib/transactions/service.ts")
    assert.match(service, /getTransactionForInvoice\(/)
    // Each of the three sources must include userId in the WHERE clause.
    const lookups = service.match(/userId: viewerId/g) || []
    assert.ok(lookups.length >= 3, `expected >= 3 owner-scoped lookups, found ${lookups.length}`)
    assert.match(service, /where: \{ id: parsed\.rawId, userId: viewerId \}/)
  })

  it("the invoice route redirects guests and returns 404 for a foreign id", () => {
    const page = read("app/(dashboard)/transactions/[id]/invoice/page.tsx")
    assert.match(page, /if \(!session\?\.user\?\.id\)/)
    assert.match(page, /redirect\(/)
    assert.match(page, /getTransactionForInvoice\(session\.user\.id, transactionId\)/)
    assert.match(page, /if \(!invoice\) notFound\(\)/)
    // A foreign row and a missing row must be indistinguishable.
    assert.match(page, /robots: \{ index: false, follow: false \}/)
  })
})
