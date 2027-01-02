import test, { describe } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

/**
 * Razorpay live-mode readiness guards (source-level, no DB required).
 *
 * 1. A Pass order must be rejected server-side when the user already holds a Pass.
 * 2. Refund webhooks must mark the Payment REFUNDED and revoke Pass entitlement.
 */

const ROOT = process.cwd()

function readRepoFile(relPath: string): string {
    return fs.readFileSync(path.resolve(ROOT, relPath), "utf-8")
}

describe("createRazorpayOrder — duplicate Pass purchase guard", () => {
    const source = readRepoFile("lib/actions/payment/razorpay.ts")

    test("imports hasActivePass from the canonical entitlement module", () => {
        assert.match(source, /import \{ hasActivePass \} from "@\/lib\/auth\/entitlements"/)
    })

    test("rejects a second Pass order with the canonical message", () => {
        assert.match(
            source,
            /if \(resolvedItemType === "pass"\) \{\s*const alreadyHasPass = await hasActivePass\(userId\)\s*if \(alreadyHasPass\) \{\s*throw new Error\("You already have an active AspirantBook Pass"\)/,
            "Pass order must be rejected when the user already has an active Pass"
        )
    })

    test("the guard runs before any Razorpay order is created", () => {
        const guardIdx = source.indexOf("You already have an active AspirantBook Pass")
        const orderCallIdx = source.indexOf("orders.create")
        assert.ok(guardIdx > 0, "guard missing")
        assert.ok(orderCallIdx > 0, "orders.create missing")
        assert.ok(guardIdx < orderCallIdx, "guard must run before orders.create")
    })

    test("course orders are not blocked by the Pass guard", () => {
        assert.match(source, /courseId\s*\?\s*"course"\s*:\s*"pass"/)
        assert.match(source, /if \(resolvedItemType === "pass"\) \{[\s\S]{0,400}hasActivePass\(userId\)/)
    })

    test("blocks series, iet, and book orders when the user already has an active Pass", () => {
        assert.match(
            source,
            /resolvedItemType === "series"[\s\S]*?This test series is already included in your active AspirantBook Pass\./
        )
        assert.match(
            source,
            /resolvedItemType === "iet"[\s\S]*?IET access is already included in your active AspirantBook Pass\./
        )
        assert.match(
            source,
            /resolvedItemType === "book"[\s\S]*?This book is already included in your active AspirantBook Pass\./
        )
    })
})

describe("Phase 4 Pass-holder client & mobile enrollment guards", () => {
    test("usePassStatus renders the guest view while NextAuth session is loading (SSR-safe)", () => {
        const src = readRepoFile("lib/auth/usePassStatus.ts")
        assert.match(src, /if \(status === "loading"\) \{\s*setState\(\{ hasActivePass: false, isLoading: false, error: false \}\)\s*return/)
    })

    test("useSamePageBuyNow blocks Pass-included paid items before creating an order", () => {
        const src = readRepoFile("lib/payments/useSamePageBuyNow.ts")
        assert.match(src, /item\.type !== "course"/)
        assert.match(src, /passStatus\.hasActivePass/)
    })

    test("mobile series detail checks enrollType and expiresAt for paid series", () => {
        const src = readRepoFile("lib/services/exam.service.ts")
        assert.match(src, /select:\s*\{\s*status:\s*true,\s*enrollType:\s*true,\s*expiresAt:\s*true\s*\}/)
        assert.match(src, /enrollment\.enrollType === "PURCHASED" \|\|/)
        assert.match(src, /enrollment\.enrollType === "PASS"/)
    })
})

describe("Razorpay refund webhook handling", () => {
    const source = readRepoFile("lib/payments/razorpay-webhook.ts")

    test("handles both refund.created and refund.processed", () => {
        assert.match(
            source,
            /event\.event === "refund\.created" \|\| event\.event === "refund\.processed"/,
            "refund events must be handled after signature verification"
        )
    })

    test("looks the Payment up by razorpayPaymentId / externalId", () => {
        assert.match(source, /\{ razorpayPaymentId \}/)
        assert.match(source, /\{ externalId: razorpayPaymentId \}/)
    })

    test("marks the payment REFUNDED and stores the refundId in metadata", () => {
        assert.match(source, /status: "REFUNDED"/)
        assert.match(source, /refundId: refundId \?\? null/)
    })

    test("cancels the linked subscription so Pass access is revoked", () => {
        assert.match(source, /if \(refundedPayment\.subscriptionId\)/)
        assert.match(source, /status: "CANCELED"/)
    })

    test("refund handling sits after the signature + replay checks", () => {
        const verifyIdx = source.indexOf("verifyRazorpayWebhookSignature(body, signature)")
        const refundIdx = source.indexOf('event.event === "refund.created"')
        assert.ok(verifyIdx > 0, "signature verification missing")
        assert.ok(refundIdx > verifyIdx, "refund handling must follow signature verification")
    })
})

describe("Guarantee copy alignment", () => {
    test("batch detail page no longer claims an unqualified 100% satisfaction guarantee", () => {
        const source = readRepoFile("app/batches/[slug]/BatchDetailClient.tsx")
        assert.doesNotMatch(source, /100% Satisfaction Guarantee/i)
        assert.match(source, /SSL Encrypted &bull; Verified Digital Content &bull; Instant Access/)
    })

    test("checkout page uses the same trust line", () => {
        const source = readRepoFile("app/checkout/page.tsx")
        assert.doesNotMatch(source, /100% Satisfaction Guarantee/i)
        assert.match(source, /SSL Encrypted &bull; Verified Digital Content &bull; Instant Access/)
    })
})

describe("Policy reachability after the footer restriction", () => {
    const drawer = readRepoFile("components/layout/MobileDrawer.tsx")
    const footer = readRepoFile("components/layout/Footer.tsx")

    test("the app navigation drawer no longer carries legal/policy links", () => {
        for (const href of ["/about", "/pricing", "/terms", "/privacy", "/refund", "/shipping", "/contact"]) {
            assert.ok(
                !drawer.includes(`href: "${href}"`),
                `${href} must not be a navigation item; policies live in the footer`
            )
        }
        assert.ok(!drawer.includes("Policies &amp; Help"), "the drawer must not have a policies section")
    })

    test("the shared Footer still links every public policy route", () => {
        for (const href of ["/about", "/pricing", "/privacy", "/terms", "/refund", "/shipping", "/contact"]) {
            assert.ok(
                footer.includes(`href="${href}"`),
                `Footer must link to ${href} so policies stay reachable`
            )
        }
    })

    test("the Footer renders on the landing page and policy pages cross-link", () => {
        assert.match(readRepoFile("app/page.tsx"), /<Footer \/>/)
        // The legal pages keep their own compact cross-link row (they do not
        // embed the marketing footer), so every policy stays one click away.
        const policyPages = ["app/terms/page.tsx", "app/privacy/page.tsx", "app/refund/page.tsx", "app/shipping/page.tsx"]
        const linked = new Set<string>()
        for (const page of policyPages) {
            const source = readRepoFile(page)
            for (const route of ["/terms", "/privacy", "/refund", "/shipping"]) {
                if (source.includes(`href="${route}"`)) linked.add(route)
            }
        }
        for (const route of ["/terms", "/privacy", "/refund", "/shipping"]) {
            assert.ok(linked.has(route), `policy pages must link to ${route}`)
        }
    })

    test("learning screens no longer render the legal footer", () => {
        assert.doesNotMatch(readRepoFile("app/pricing/page.tsx"), /<Footer \/>/)
        assert.doesNotMatch(readRepoFile("app/(dashboard)/courses/page.tsx"), /<Footer \/>/)
    })

    test("checkout surfaces still show Terms, Refund and Privacy at the pay button", () => {
        const links = readRepoFile("components/legal/CheckoutPolicyLinks.tsx")
        for (const href of ["/terms", "/refund", "/privacy"]) {
            assert.ok(links.includes(`href="${href}"`), `checkout policy links must include ${href}`)
        }
        for (const surface of [
            "components/pass/PassPurchaseModal.tsx",
            "components/books/CartDrawer.tsx",
            "app/(dashboard)/books/cart/page.tsx",
            "components/courses/EnrollButton.tsx",
            "components/test-series/EnrollButton.tsx",
            "app/batches/[slug]/BatchDetailClient.tsx",
        ]) {
            assert.match(
                readRepoFile(surface),
                /CheckoutPolicyLinks/,
                `${surface} must render the checkout policy links`
            )
        }
    })

    test("sitemap includes every public policy route exactly once", () => {
        const sitemap = readRepoFile("app/sitemap.ts")
        for (const route of ["/about", "/shipping", "/terms", "/privacy", "/refund", "/contact", "/pricing"]) {
            const matches = sitemap.split(`\${baseUrl}${route}\``).length - 1
            assert.equal(matches, 1, `${route} must appear exactly once in the sitemap`)
        }
    })
})
