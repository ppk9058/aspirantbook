import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  computeDiscountPercent,
  formatTestTypeKicker,
  isTestFreeForViewer,
  isTestLockedForViewer,
  resolveDiscountLabel,
  resolveTestCardBullets,
  resolveTestCardTitleSize,
} from "../../packages/shared/src/test-series-card"

describe("shared test-series card helpers", () => {
  it("formats readable uppercase kickers for known and custom test types", () => {
    assert.equal(formatTestTypeKicker("FULL_MOCK"), "FULL-LENGTH MOCK TEST")
    assert.equal(formatTestTypeKicker("FULL MOCK"), "FULL-LENGTH MOCK TEST")
    assert.equal(formatTestTypeKicker("CHAPTER_TEST"), "CHAPTER TEST")
    assert.equal(formatTestTypeKicker("SECTIONAL"), "SECTIONAL TEST")
    assert.equal(formatTestTypeKicker("custom_type"), "CUSTOM TYPE")
    assert.equal(formatTestTypeKicker(null), "FULL-LENGTH MOCK TEST")
  })

  it("derives two exam-specific bullets and strips a trailing Exam suffix", () => {
    assert.deepEqual(resolveTestCardBullets("BPSC Combined Exam", "BPSC"), [
      "Strict BPSC Combined PYQ patterns",
      "Designed as probable BPSC Combined questions can be asked in final exam",
    ])
    assert.deepEqual(resolveTestCardBullets(null, "UPSC"), [
      "Strict UPSC PYQ patterns",
      "Designed as probable UPSC questions can be asked in final exam",
    ])
    assert.deepEqual(resolveTestCardBullets("", ""), [
      "Strict previous-year pattern",
      "Designed as probable questions for the final exam",
    ])
  })

  it("shrinks the title size bucket as titles get longer", () => {
    assert.equal(resolveTestCardTitleSize("Short Title"), "default")
    assert.equal(resolveTestCardTitleSize("72nd BPSC Full Length Test 4"), "compact")
    assert.equal(resolveTestCardTitleSize("A".repeat(25)), "compact")
    assert.equal(resolveTestCardTitleSize("A".repeat(37)), "small")
    assert.equal(resolveTestCardTitleSize("A".repeat(51)), "tiny")
    assert.equal(resolveTestCardTitleSize(null), "default")
  })

  it("computes discount percentages and labels consistently", () => {
    assert.equal(computeDiscountPercent(99, 499), 80)
    assert.equal(computeDiscountPercent(500, 500), null)
    assert.equal(computeDiscountPercent(0, 500), null)
    assert.equal(resolveDiscountLabel({ discountLabel: "" }, 99, 499), "Discount of 80% applied")
    assert.equal(resolveDiscountLabel({ discountLabel: "Festival" }, 99, 499), "Festival")
    assert.equal(resolveDiscountLabel({ discountLabel: "" }, 499, null), null)
  })

  it("treats free tests, FREE access mode and free series as unlocked", () => {
    assert.equal(isTestFreeForViewer({ isFree: true }), true)
    assert.equal(isTestFreeForViewer({ accessMode: "FREE" }), true)
    assert.equal(isTestFreeForViewer({ seriesIsFree: true }), true)
    assert.equal(isTestFreeForViewer({ isFree: false, accessMode: "PRO", seriesIsFree: false }), false)

    assert.equal(
      isTestLockedForViewer({ isFree: true, isEnrolled: false, hasActivePass: false }),
      false
    )
    assert.equal(
      isTestLockedForViewer({
        isFree: false,
        accessMode: "PRO",
        seriesIsFree: false,
        isEnrolled: false,
        hasActivePass: false,
      }),
      true
    )
    assert.equal(
      isTestLockedForViewer({
        isFree: false,
        accessMode: "PRO",
        seriesIsFree: false,
        isEnrolled: true,
      }),
      false
    )
    assert.equal(
      isTestLockedForViewer({
        isFree: false,
        accessMode: "PRO",
        seriesIsFree: false,
        hasActivePass: true,
      }),
      false
    )
  })
})
