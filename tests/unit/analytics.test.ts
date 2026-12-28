import { describe, it, beforeEach, afterEach } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import {
  isValidGaId,
  isValidClarityId,
  isAnalyticsEnvAllowed,
  getAnalyticsConfig,
} from "../../lib/analytics/config"
import {
  isSensitivePath,
  stripQueryAndHash,
  mapPathToFeature,
} from "../../lib/analytics/routes"
import {
  secondsToBucket,
  sanitizeEventParams,
  trackEvent,
  trackPageView,
} from "../../lib/analytics/events"

describe("analytics config validators", () => {
  it("validates GA4 measurement IDs strictly", () => {
    assert.equal(isValidGaId("G-ABC12345"), true)
    assert.equal(isValidGaId("G-123456"), true)
    assert.equal(isValidGaId("G-12345"), false)
    assert.equal(isValidGaId("UA-123456-1"), false)
    assert.equal(isValidGaId("g-abc12345"), false)
    assert.equal(isValidGaId(""), false)
    assert.equal(isValidGaId(undefined), false)
    assert.equal(isValidGaId(null), false)
  })

  it("validates Microsoft Clarity project IDs strictly", () => {
    assert.equal(isValidClarityId("abcd1234"), true)
    assert.equal(isValidClarityId("AbCd12345678"), true)
    assert.equal(isValidClarityId("abc1234"), false) // 7 chars
    assert.equal(isValidClarityId("abcd123456789"), false) // 13 chars
    assert.equal(isValidClarityId("abcd-1234"), false)
    assert.equal(isValidClarityId(""), false)
    assert.equal(isValidClarityId(undefined), false)
  })

  it("disables analytics in development unless NEXT_PUBLIC_ANALYTICS_DEBUG=1", () => {
    assert.equal(isAnalyticsEnvAllowed("development", undefined), false)
    assert.equal(isAnalyticsEnvAllowed("development", "0"), false)
    assert.equal(isAnalyticsEnvAllowed("development", "1"), true)
    assert.equal(isAnalyticsEnvAllowed("production", undefined), true)
    assert.equal(isAnalyticsEnvAllowed("test", undefined), true)
  })

  it("loads nothing when IDs are unset or invalid", () => {
    const empty = getAnalyticsConfig({ NODE_ENV: "production" })
    assert.equal(empty.gaId, null)
    assert.equal(empty.clarityId, null)
    assert.equal(empty.enabled, false)

    const invalid = getAnalyticsConfig({
      NODE_ENV: "production",
      NEXT_PUBLIC_GA_ID: "bad-id",
      NEXT_PUBLIC_CLARITY_ID: "bad",
    })
    assert.equal(invalid.gaId, null)
    assert.equal(invalid.clarityId, null)
    assert.equal(invalid.enabled, false)

    const valid = getAnalyticsConfig({
      NODE_ENV: "production",
      NEXT_PUBLIC_GA_ID: "G-TEST12345",
      NEXT_PUBLIC_CLARITY_ID: "clarity99",
    })
    assert.equal(valid.gaId, "G-TEST12345")
    assert.equal(valid.clarityId, "clarity99")
    assert.equal(valid.enabled, true)

    const devBlocked = getAnalyticsConfig({
      NODE_ENV: "development",
      NEXT_PUBLIC_GA_ID: "G-TEST12345",
      NEXT_PUBLIC_CLARITY_ID: "clarity99",
    })
    assert.equal(devBlocked.enabled, false)
  })
})

describe("analytics routes: sensitive matcher, query stripping, feature map", () => {
  it("strips query strings and hashes", () => {
    assert.equal(stripQueryAndHash("/books?page=2#top"), "/books")
    assert.equal(stripQueryAndHash("/login?returnTo=%2Fpricing"), "/login")
    assert.equal(stripQueryAndHash("/?utm_source=x"), "/")
    assert.equal(stripQueryAndHash(""), "/")
  })

  it("identifies sensitive routes accurately", () => {
    assert.equal(isSensitivePath("/login"), true)
    assert.equal(isSensitivePath("/login?returnTo=/pricing"), true)
    assert.equal(isSensitivePath("/register"), true)
    assert.equal(isSensitivePath("/forgot-password"), true)
    assert.equal(isSensitivePath("/reset-password"), true)
    assert.equal(isSensitivePath("/verify-email"), true)
    assert.equal(isSensitivePath("/checkout"), true)
    assert.equal(isSensitivePath("/transactions"), true)
    assert.equal(isSensitivePath("/transactions/123/invoice"), true)
    assert.equal(isSensitivePath("/admin"), true)
    assert.equal(isSensitivePath("/admin/users"), true)
    assert.equal(isSensitivePath("/api/health"), true)

    assert.equal(isSensitivePath("/"), false)
    assert.equal(isSensitivePath("/books"), false)
    assert.equal(isSensitivePath("/pricing"), false)
    assert.equal(isSensitivePath("/iet"), false)
    assert.equal(isSensitivePath("/test-series/123"), false)
  })

  it("maps app routes to canonical feature names", () => {
    assert.equal(mapPathToFeature("/"), "home")
    assert.equal(mapPathToFeature("/iet"), "elimination_techniques")
    assert.equal(mapPathToFeature("/books/upsc-polity"), "books")
    assert.equal(mapPathToFeature("/courses/gs-1"), "courses")
    assert.equal(mapPathToFeature("/learn/gs-1/1"), "courses")
    assert.equal(mapPathToFeature("/my-learning"), "courses")
    assert.equal(mapPathToFeature("/test-series/123"), "tests")
    assert.equal(mapPathToFeature("/my-tests"), "tests")
    assert.equal(mapPathToFeature("/assessments/1"), "tests")
    assert.equal(mapPathToFeature("/pyqs/upsc"), "pyqs")
    assert.equal(mapPathToFeature("/current-affairs-quizzes/daily"), "current_affairs_quizzes")
    assert.equal(mapPathToFeature("/tutorials/polity"), "tutorials")
    assert.equal(mapPathToFeature("/pricing"), "pass")
    assert.equal(mapPathToFeature("/subscription"), "pass")
    assert.equal(mapPathToFeature("/dashboard"), "dashboard")
    assert.equal(mapPathToFeature("/question-answer/upsc"), "qna")
    assert.equal(mapPathToFeature("/doubts"), "qna")
    assert.equal(mapPathToFeature("/practice/runner"), "coding_practice")
    assert.equal(mapPathToFeature("/code-along"), "coding_practice")
    assert.equal(mapPathToFeature("/profile"), "profile")
    assert.equal(mapPathToFeature("/about"), "other")
  })
})

describe("analytics events: bucketing, whitelist, PII dropping, no-op", () => {
  const originalWindow = (globalThis as any).window

  beforeEach(() => {
    ;(globalThis as any).window = undefined
  })

  afterEach(() => {
    ;(globalThis as any).window = originalWindow
  })

  it("buckets seconds without exposing exact numbers", () => {
    assert.equal(secondsToBucket(-5), "0-10")
    assert.equal(secondsToBucket(0), "0-10")
    assert.equal(secondsToBucket(9), "0-10")
    assert.equal(secondsToBucket(10), "10-30")
    assert.equal(secondsToBucket(29), "10-30")
    assert.equal(secondsToBucket(30), "30-60")
    assert.equal(secondsToBucket(60), "60-180")
    assert.equal(secondsToBucket(180), "180-600")
    assert.equal(secondsToBucket(600), "600+")
    assert.equal(secondsToBucket(1500), "600+")
  })

  it("rejects non-whitelisted events and non-whitelisted param keys", () => {
    assert.equal(sanitizeEventParams("arbitrary_event", { foo: "bar" }), null)
    const sanitized = sanitizeEventParams("buy_pass_click", {
      location: "pricing",
      amount: 499,
      userId: "user_123",
      email: "a@b.com",
    })
    assert.deepEqual(sanitized, { location: "pricing" })
  })

  it("drops param values > 40 chars and PII-like values (emails, phones, long digits)", () => {
    const sanitized = sanitizeEventParams("cta_click", {
      location: "a".repeat(41),
      feature: "user@example.com",
    })
    assert.deepEqual(sanitized, {})

    const phoneDropped = sanitizeEventParams("nav_click", {
      item: "+91 98765-43210",
      feature: "order_12345678",
    })
    assert.deepEqual(phoneDropped, {})

    const safe = sanitizeEventParams("nav_click", {
      item: "books",
      feature: "books",
    })
    assert.deepEqual(safe, { item: "books", feature: "books" })
  })

  it("whitelists PYQ study and test-series promo events while dropping unknown keys", () => {
    assert.deepEqual(
      sanitizeEventParams("pyq_study_action", {
        action: "select_option",
        feature: "pyqs",
        paper: "70th",
        surface: "solved_paper",
        detail: "q_42",
        questionText: "private question text",
        email: "user@example.com",
      }),
      {
        action: "select_option",
        feature: "pyqs",
        paper: "70th",
        surface: "solved_paper",
        detail: "q_42",
      }
    )
    assert.deepEqual(
      sanitizeEventParams("test_series_click", {
        location: "solved_paper_mid",
        feature: "pyqs",
        slug: "should-drop",
      }),
      { location: "solved_paper_mid", feature: "pyqs" }
    )
  })

  it("is a safe no-op when GA is not loaded", () => {
    assert.doesNotThrow(() => trackEvent("buy_pass_click", { location: "pricing" }))
    assert.doesNotThrow(() => trackPageView("/books?q=1"))
  })

  it("forwards whitelisted events and strips query/hash on page_view when gtag is present", () => {
    const calls: any[] = []
    ;(globalThis as any).window = {
      gtag: (...args: any[]) => calls.push(args),
    }

    trackEvent("buy_pass_click", { location: "pricing", secret: "drop" })
    trackEvent("unknown_event", { location: "pricing" })
    trackPageView("/books?page=3#section")
    trackPageView("/login?returnTo=/pricing") // sensitive -> skipped

    assert.equal(calls.length, 2)
    assert.deepEqual(calls[0], ["event", "buy_pass_click", { location: "pricing" }])
    assert.deepEqual(calls[1], ["event", "page_view", { page_path: "/books" }])
  })
})

describe("PYQ analytics instrumentation coverage", () => {
  it("tracks solved-paper, practice-set, and QuestionActions interactions", () => {
    const solved = readFileSync(
      resolve(__dirname, "../../components/pyqs/solved/SolvedPaperClient.tsx"),
      "utf8"
    )
    assert.match(solved, /trackEvent\("pyq_study_action"/)
    assert.match(solved, /handleToggleMode/)
    assert.match(solved, /handleSelectSection/)
    assert.match(solved, /trackAction\("share", "copied"\)/)
    assert.match(solved, /trackAction\("share", "failed"\)/)
    assert.match(solved, /trackAction\("print"\)/)

    const card = readFileSync(
      resolve(__dirname, "../../components/pyqs/solved/SolvedQuestionCard.tsx"),
      "utf8"
    )
    assert.match(card, /trackEvent\("pyq_study_action"/)
    assert.match(card, /action,/)
    assert.match(card, /handleSelectOption/)

    for (const file of [
      "../../components/question-answer/Bpsc70thSetView.tsx",
      "../../components/question-answer/Bpsc71stSetView.tsx",
    ]) {
      const src = readFileSync(resolve(__dirname, file), "utf8")
      assert.match(src, /action: "set_completed"/)
      assert.match(src, /trackAction\("reset_all"\)/)
      assert.match(src, /analytics=\{analyticsBase\}/)
    }

    const actions = readFileSync(
      resolve(__dirname, "../../components/pyq/QuestionActions.tsx"),
      "utf8"
    )
    assert.match(actions, /trackAction\("print"\)/)
    assert.match(actions, /trackAction\("share", "failed"\)/)
  })

  it("documents the new events and dashboard blueprint", () => {
    const docs = readFileSync(resolve(__dirname, "../../docs/analytics.md"), "utf8")
    assert.match(docs, /pyq_study_action/)
    assert.match(docs, /test_series_click/)
    assert.match(docs, /Dashboard & Exploration Blueprint/)
  })
})

describe("Analytics component gtag dataLayer shim", () => {
  it("pushes arguments (not Array.from(arguments)) into dataLayer so gtag.js processes calls", () => {
    const src = readFileSync(
      resolve(__dirname, "../../components/analytics/Analytics.tsx"),
      "utf8"
    )
    assert.match(src, /window\.dataLayer\.push\(arguments\)/)
    assert.doesNotMatch(src, /Array\.from\(arguments\)/)
  })
})
