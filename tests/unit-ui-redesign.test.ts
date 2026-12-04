import test from "node:test"
import assert from "node:assert/strict"
import { truncateToNonEmptyLines } from "../lib/utils/text-truncation"
import { parseWhyThisSeries } from "../lib/test-series/why-this-series"
import { shouldShowGoogleLogin } from "../lib/auth/google-visibility"

test("truncateToNonEmptyLines: handles null, empty, and <=5 non-empty lines without truncation", () => {
    assert.deepEqual(truncateToNonEmptyLines(null, 5), {
        preview: "",
        isTruncated: false,
        totalNonEmptyLines: 0,
    })
    assert.deepEqual(truncateToNonEmptyLines("   \n  ", 5), {
        preview: "",
        isTruncated: false,
        totalNonEmptyLines: 0,
    })

    const shortText = "Line 1\n\nLine 2\nLine 3\nLine 4\nLine 5"
    const res = truncateToNonEmptyLines(shortText, 5)
    assert.equal(res.isTruncated, false)
    assert.equal(res.preview, shortText)
    assert.equal(res.totalNonEmptyLines, 5)
})

test("truncateToNonEmptyLines: truncates >5 non-empty lines while preserving internal blank lines", () => {
    const longText = [
        "Heading 1",
        "",
        "Line 2",
        "Line 3",
        "",
        "Line 4",
        "Line 5",
        "",
        "Line 6 (hidden)",
        "Line 7 (hidden)",
    ].join("\n")

    const res = truncateToNonEmptyLines(longText, 5)
    assert.equal(res.isTruncated, true)
    assert.equal(res.totalNonEmptyLines, 7)
    assert.equal(
        res.preview,
        ["Heading 1", "", "Line 2", "Line 3", "", "Line 4", "Line 5"].join("\n")
    )
})

test("parseWhyThisSeries: handles null/empty and <2 cards fallback", () => {
    assert.deepEqual(parseWhyThisSeries(null), {
        intro: [],
        cards: [],
        outro: [],
        isCardGrid: false,
    })
    assert.deepEqual(parseWhyThisSeries(""), {
        intro: [],
        cards: [],
        outro: [],
        isCardGrid: false,
    })

    const singleCard = "Intro paragraph\n\n1. Only One Card\nSome description."
    const singleRes = parseWhyThisSeries(singleCard)
    assert.equal(singleRes.isCardGrid, false)
    assert.equal(singleRes.cards.length, 1)
})

test("parseWhyThisSeries: parses numbered blocks with intro and outro into card grid", () => {
    const input = [
        "Why Choose AspirantBook's Test Series?",
        "",
        "Success requires consistent practice and revision.",
        "",
        "1. Syllabus-Oriented Preparation",
        "Every sectional test focuses on specific subjects.",
        "Helps cover the entire syllabus.",
        "",
        "2) Bihar-Centric Approach",
        "Special emphasis on history and geography.",
        "",
        "3. Daily rank lists",
        "Benchmark performance daily.",
        "",
        "Start practicing today for best results.",
    ].join("\n")

    const res = parseWhyThisSeries(input)
    assert.equal(res.isCardGrid, true)
    assert.deepEqual(res.intro, [
        "Why Choose AspirantBook's Test Series?",
        "Success requires consistent practice and revision.",
    ])
    assert.deepEqual(res.cards, [
        {
            title: "Syllabus-Oriented Preparation",
            description: "Every sectional test focuses on specific subjects. Helps cover the entire syllabus.",
        },
        {
            title: "Bihar-Centric Approach",
            description: "Special emphasis on history and geography.",
        },
        {
            title: "Daily rank lists",
            description: "Benchmark performance daily.",
        },
    ])
    assert.deepEqual(res.outro, ["Start practicing today for best results."])
})

test("shouldShowGoogleLogin: hides Google for enroll, buy, or onSuccessCallback; shows otherwise", () => {
    assert.equal(shouldShowGoogleLogin(), true)
    assert.equal(shouldShowGoogleLogin({}), true)
    assert.equal(shouldShowGoogleLogin({ actionType: "login" }), true)
    assert.equal(shouldShowGoogleLogin({ actionType: "details" }), true)
    assert.equal(shouldShowGoogleLogin({ actionType: "unknown_action" }), true)
    assert.equal(shouldShowGoogleLogin({ actionType: "enroll" }), false)
    assert.equal(shouldShowGoogleLogin({ actionType: "buy" }), false)
    assert.equal(shouldShowGoogleLogin({ onSuccessCallback: () => {} }), false)
    assert.equal(
        shouldShowGoogleLogin({ actionType: "enroll", onSuccessCallback: () => {} }),
        false
    )
    assert.equal(
        shouldShowGoogleLogin({ actionType: "buy", onSuccessCallback: () => {} }),
        false
    )
})
