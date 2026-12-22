import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8")

test("EnrollButton: priced series shows one price block + Buy Now popup, hides Pass modal", () => {
  const src = read("components/test-series/EnrollButton.tsx")
  assert.ok(src.includes("isIndividuallyPriced(effectivePrice)"), "Must use shared isIndividuallyPriced helper")
  assert.ok(src.includes('type: "series"'), "Must invoke useSamePageBuyNow with type: series")
  assert.ok(src.includes('data-testid="series-price-display"'), "Must render the single price display")
  assert.ok(src.includes('"series-buy-btn"'), "Must render the Buy CTA")
  assert.ok(src.includes('"Buy Now"'), "Must render Buy Now label (price lives in the price block)")
  assert.ok(!src.includes("`Buy ${formattedPrice}`"), "Must not repeat the price inside the button label")
  assert.ok(src.includes("Included in your Pass"), "Must show Included in your Pass for Pass holders on priced series")
  assert.ok(src.includes("{!isPriced && ("), "Must hide PassPurchaseModal when series is priced")
  assert.ok(src.includes("Purchasing means you agree to our"), "Must show purchasing policy copy when priced")
})

test("TestActionButton: shows Buy to unlock (no price) when locked & priced, Unlock with Pass when unpriced", () => {
  const src = read("components/test-series/TestActionButton.tsx")
  assert.ok(src.includes("isIndividuallyPriced(price)"), "Must use shared isIndividuallyPriced helper")
  assert.ok(src.includes('"Buy to unlock"'), "Must show Buy to unlock for priced locked tests")
  assert.ok(!src.includes("Buy ₹"), "Locked test row must not repeat the series price")
  assert.ok(src.includes('"Unlock with Pass"'), "Must keep Unlock with Pass for unpriced locked tests")
})

test("useSamePageBuyNow: supports series, iet, batch, book via createRazorpayOrder without client enroll claim", () => {
  const src = read("lib/payments/useSamePageBuyNow.ts")
  assert.ok(src.includes('item.type === "series"'), "Must handle series")
  assert.ok(src.includes('item.type === "iet"'), "Must handle iet")
  assert.ok(src.includes('item.type === "batch"'), "Must handle batch")
  assert.ok(src.includes('item.type === "book"'), "Must handle book")
  assert.ok(src.includes("itemType: resolvedItemType"), "Must pass itemType to createRazorpayOrder")
  assert.ok(src.includes("itemId: resolvedItemId"), "Must pass itemId to createRazorpayOrder")
  // Confirm the new unified branch does NOT call /api/exam/series/enroll
  const unifiedStart = src.indexOf('item.type === "series" ||')
  const packageStart = src.indexOf('} else if (item.type === "package") {', unifiedStart)
  const unifiedBlock = src.slice(unifiedStart, packageStart)
  assert.ok(!unifiedBlock.includes("/api/exam/series/enroll"), "New per-item branch must rely on server fulfilPaymentOrder")
})

test("TestSeriesDetailClient & IetClient: hide Pass promo when priced, single hero Buy CTA, no duplicate price card", () => {
  const seriesDetail = read("app/(dashboard)/test-series/[id]/TestSeriesDetailClient.tsx")
  assert.ok(seriesDetail.includes("SHOW_PREMIUM_PLAN && !isSeriesPriced && !passStatus.hasActivePass"), "Must hide PASS card on priced series")
  assert.ok(!seriesDetail.includes('data-testid="series-card-buy-btn"'), "Must not render a duplicate right-column Buy button")
  assert.ok(!seriesDetail.includes('data-testid="series-individual-price-card"'), "Must not render a duplicate right-column price card")
  assert.ok(seriesDetail.includes("{!hasAccess && ("), "Must hide mobile sticky bar when user already has access")
  assert.ok(seriesDetail.includes('data-testid="mobile-sticky-buy-bar"'), "Must render priced mobile sticky buy bar above bottom nav")
  assert.ok(seriesDetail.includes('data-testid="mobile-sticky-pass-bar"'), "Must keep unpriced mobile sticky pass bar above bottom nav")
  assert.ok(!seriesDetail.includes("/checkout?itemType=series"), "Must not redirect to /checkout?itemType=series from TestSeriesDetailClient")

  const ietPage = read("app/(dashboard)/iet/page.tsx")
  assert.ok(ietPage.includes("getIetPricing()"), "IET server page must load pricing via getIetPricing()")

  const ietClient = read("components/iet/IetClient.tsx")
  assert.ok(ietClient.includes("isIndividuallyPriced(pricing?.price)"), "IetClient must use shared helper")
  assert.ok(ietClient.includes("{!isIetPriced && !hasActivePass && ("), "IetClient must hide PassHeroBanner when priced")
  assert.ok(ietClient.includes('data-testid="iet-banner-buy-btn"'), "IetClient must render Buy banner when priced")
  assert.ok(ietClient.includes("Included in your Pass"), "IetClient must show Included in your Pass for Pass holders")
})
