/**
 * Pure logic for the per-series landing content (six-step journey band and
 * hero display extras). No database access: only the normalizer and helpers.
 */
import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  DEFAULT_SERIES_DISPLAY_CONFIG,
  MAX_JOURNEY_STEPS,
  cloneDefaultSeriesDisplayConfig,
  computeDiscountPercent,
  normalizeSeriesDisplayConfig,
  resolveDiscountLabel,
  seriesDisplayConfigKey,
} from "../../lib/test-series/display-config.shared"

describe("test-series display config normalizer", () => {
  it("returns the built-in defaults for missing or malformed payloads", () => {
    for (const raw of [null, undefined, "oops", 42, []]) {
      const cfg = normalizeSeriesDisplayConfig(raw)
      assert.equal(cfg.journey.enabled, true)
      assert.equal(cfg.journey.steps.length, 6)
      assert.equal(cfg.journey.steps[0].title, "Attempt")
      assert.equal(cfg.journey.steps[5].title, "SWOT Analysis")
      assert.equal(cfg.hero.ribbonText, "ONLINE")
    }
  })

  it("keeps a series-specific payload and trims/sanitizes fields", () => {
    const cfg = normalizeSeriesDisplayConfig({
      journey: {
        enabled: false,
        heading: "  Custom heading  ",
        headingHighlight: "  Highlight  ",
        steps: [
          {
            id: "custom-1",
            badge: " 10:00 AM ",
            title: "  My Step  ",
            description: "  Do this  ",
            icon: "trophy-is-not-valid",
            accent: "pink",
          },
        ],
      },
      hero: { ribbonText: " LIVE ", badgeText: " NEW ", discountLabel: "10% off", exploreLabel: " VIEW " },
    })

    assert.equal(cfg.journey.enabled, false)
    assert.equal(cfg.journey.heading, "Custom heading")
    assert.equal(cfg.journey.headingHighlight, "Highlight")
    assert.equal(cfg.journey.steps.length, 1)
    assert.equal(cfg.journey.steps[0].id, "custom-1")
    assert.equal(cfg.journey.steps[0].badge, "10:00 AM")
    assert.equal(cfg.journey.steps[0].title, "My Step")
    // Invalid icon/accent fall back to safe values instead of being persisted.
    assert.equal(cfg.journey.steps[0].icon, "attempt")
    assert.equal(cfg.journey.steps[0].accent, "blue")
    assert.equal(cfg.hero.ribbonText, "LIVE")
    assert.equal(cfg.hero.badgeText, "NEW")
    assert.equal(cfg.hero.discountLabel, "10% off")
    assert.equal(cfg.hero.exploreLabel, "VIEW")
  })

  it("allows removing every step and respects the max step cap", () => {
    const empty = normalizeSeriesDisplayConfig({ journey: { steps: [] } })
    assert.deepEqual(empty.journey.steps, [])

    const many = Array.from({ length: MAX_JOURNEY_STEPS + 5 }, (_, i) => ({
      id: `s-${i}`,
      title: `Step ${i + 1}`,
    }))
    const capped = normalizeSeriesDisplayConfig({ journey: { steps: many } })
    assert.equal(capped.journey.steps.length, MAX_JOURNEY_STEPS)
  })

  it("drops untitled steps and de-duplicates ids", () => {
    const cfg = normalizeSeriesDisplayConfig({
      journey: {
        steps: [
          { id: "dup", title: "First" },
          { id: "dup", title: "Second" },
          { id: "blank", title: "   " },
        ],
      },
    })
    assert.deepEqual(
      cfg.journey.steps.map((s) => s.id),
      ["dup", "dup-2"]
    )
    assert.deepEqual(
      cfg.journey.steps.map((s) => s.title),
      ["First", "Second"]
    )
  })

  it("never shares step objects between default clones", () => {
    const a = cloneDefaultSeriesDisplayConfig()
    a.journey.steps[0].title = "Mutated"
    assert.equal(DEFAULT_SERIES_DISPLAY_CONFIG.journey.steps[0].title, "Attempt")
    assert.notEqual(a.journey.steps[0], cloneDefaultSeriesDisplayConfig().journey.steps[0])
  })

  it("uses a series-scoped platform setting key", () => {
    assert.equal(seriesDisplayConfigKey("abc123"), "test-series-display:abc123")
  })
})

describe("test-series discount helpers", () => {
  it("computes rounded discount only when original > price", () => {
    assert.equal(computeDiscountPercent(1899, 5299), 64)
    assert.equal(computeDiscountPercent(99, 499), 80)
    assert.equal(computeDiscountPercent(500, 500), null)
    assert.equal(computeDiscountPercent(600, 500), null)
    assert.equal(computeDiscountPercent(0, 500), null)
    assert.equal(computeDiscountPercent(null, 500), null)
  })

  it("prefers an explicit label override over the auto-computed label", () => {
    const auto = resolveDiscountLabel({ ...DEFAULT_SERIES_DISPLAY_CONFIG.hero, discountLabel: "" }, 99, 499)
    assert.equal(auto, "Discount of 80% applied")

    const override = resolveDiscountLabel(
      { ...DEFAULT_SERIES_DISPLAY_CONFIG.hero, discountLabel: "Festival offer" },
      99,
      499
    )
    assert.equal(override, "Festival offer")

    const none = resolveDiscountLabel({ ...DEFAULT_SERIES_DISPLAY_CONFIG.hero, discountLabel: "" }, 499, null)
    assert.equal(none, null)
  })
})
