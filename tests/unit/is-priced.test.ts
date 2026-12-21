import test from "node:test"
import assert from "node:assert/strict"
import { isIndividuallyPriced } from "../../lib/pricing/is-priced"

test("isIndividuallyPriced returns true only for finite positive numbers", () => {
  assert.equal(isIndividuallyPriced(99), true)
  assert.equal(isIndividuallyPriced(1), true)
  assert.equal(isIndividuallyPriced(499), true)
  assert.equal(isIndividuallyPriced(0.5), true)
})

test("isIndividuallyPriced returns false for null, undefined, 0, negative, NaN, Infinity", () => {
  assert.equal(isIndividuallyPriced(null), false)
  assert.equal(isIndividuallyPriced(undefined), false)
  assert.equal(isIndividuallyPriced(0), false)
  assert.equal(isIndividuallyPriced(-1), false)
  assert.equal(isIndividuallyPriced(-499), false)
  assert.equal(isIndividuallyPriced(Number.NaN), false)
  assert.equal(isIndividuallyPriced(Number.POSITIVE_INFINITY), false)
  assert.equal(isIndividuallyPriced(Number.NEGATIVE_INFINITY), false)
})
