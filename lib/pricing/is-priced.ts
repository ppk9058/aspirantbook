/**
 * Single shared predicate for whether an item has an individual price set.
 * "Priced" means a finite numeric price strictly greater than 0.
 *
 * When true:
 * - Pass holders still keep full access (final access rule).
 * - Non-Pass users without a purchase see "Buy ₹<price>" (Razorpay popup)
 *   instead of "Get Pass" or Pass promo banners on that item's page.
 *
 * When false (null, undefined, 0, negative, NaN, Infinity):
 * - All existing Pass UI and free enrollment behavior stay unchanged.
 */
export function isIndividuallyPriced(price: number | null | undefined): price is number {
  return typeof price === "number" && Number.isFinite(price) && price > 0
}
