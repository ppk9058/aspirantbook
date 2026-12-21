import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8")

test("EnrollButton: uses isIndividuallyPriced, shows Buy ₹<price> popup, hides Pass modal when priced", () => {
  const src = read("components/test-series/EnrollButton.tsx")
  assert.ok(src.includes("isIndividuallyPriced(effectivePrice)"), "Must use shared isIndividuallyPriced helper")
  assert.ok(src.includes('type: "series"'), "Must invoke useSamePageBuyNow with type: series")
  assert.ok(src.includes("`Buy ${formattedPrice}`"), "Must render Buy ₹<price> label")
  assert.ok(src.includes("Included in your Pass"), "Must show Included in your Pass for Pass holders on priced series")
  assert.ok(src.includes("{!isPriced && ("), "Must hide PassPurchaseModal when series is priced")
  assert.ok(src.includes("Purchasing means you agree to our"), "Must show purchasing policy copy when priced")
})

test("TestActionButton: shows Buy ₹<price> when locked & priced, Unlock with Pass when unpriced", () => {
  const src = read("components/test-series/TestActionButton.tsx")
  assert.ok(src.includes("isIndividuallyPriced(price)"), "Must use shared isIndividuallyPriced helper")
  assert.ok(src.includes("`Buy ₹${price.toLocaleString(\"en-IN\")}`"), "Must show Buy ₹<price> for priced locked tests")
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

test("TestSeriesDetailClient & IetClient: hide Pass promo when priced and wire Buy popup", () => {
  const seriesDetail = read("app/(dashboard)/test-series/[id]/TestSeriesDetailClient.tsx")
  assert.ok(seriesDetail.includes("SHOW_PREMIUM_PLAN && !isSeriesPriced && !passStatus.hasActivePass"), "Must hide PASS card on priced series")
  assert.ok(seriesDetail.includes('data-testid="series-card-buy-btn"'), "Must render Buy button popup on right card")
  assert.ok(!seriesDetail.includes("/checkout?itemType=series"), "Must not redirect to /checkout?itemType=series from TestSeriesDetailClient")

  const ietPage = read("app/(dashboard)/iet/page.tsx")
  assert.ok(ietPage.includes("getIetPricing()"), "IET server page must load pricing via getIetPricing()")

  const ietClient = read("components/iet/IetClient.tsx")
  assert.ok(ietClient.includes("isIndividuallyPriced(pricing?.price)"), "IetClient must use shared helper")
  assert.ok(ietClient.includes("{!isIetPriced && !hasActivePass && ("), "IetClient must hide PassHeroBanner when priced")
  assert.ok(ietClient.includes('data-testid="iet-banner-buy-btn"'), "IetClient must render Buy banner when priced")
  assert.ok(ietClient.includes("Included in your Pass"), "IetClient must show Included in your Pass for Pass holders")
})
