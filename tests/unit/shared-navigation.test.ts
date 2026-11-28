import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

import { MENU_LABELS, MENU_PATHS } from "@aspirantbook/shared"

const ROOT = process.cwd()
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf-8")

describe("shared navigation contract", () => {
  it("pins the canonical labels used by web and Expo", () => {
    assert.equal(MENU_LABELS.book, "Book")
    assert.equal(MENU_LABELS.questionAnswer, "Question & Answer")
    assert.equal(MENU_LABELS.myTransactions, "My Transactions")
    assert.equal(MENU_LABELS.myBatches, "My Batches & Enrollments")
    assert.equal(MENU_LABELS.pyqs, "Previous Year Papers (PYQs)")
    assert.equal(MENU_LABELS.testSeries, "Test Series & Mocks")
    assert.equal(MENU_LABELS.tutorials, "Tutorials & Articles")
    assert.equal(MENU_LABELS.currentAffairs, "Current Affairs & Quizzes")
  })

  it("pins the canonical destinations", () => {
    assert.equal(MENU_PATHS.book, "/books")
    assert.equal(MENU_PATHS.questionAnswer, "/question-answer")
    assert.equal(MENU_PATHS.myTransactions, "/transactions")
  })

  it("web sidebar, web drawer and Expo drawer all import the shared labels", () => {
    for (const file of [
      "components/layout/LeftSidebar.tsx",
      "components/layout/MobileDrawer.tsx",
      "components/layout/MobileProfileSheet.tsx",
      "apps/mobile/src/components/shell/MobileDrawer.tsx",
      "apps/mobile/src/components/shell/MobileProfileSheet.tsx",
    ]) {
      const source = read(file)
      assert.match(source, /from "@aspirantbook\/shared"/, `${file} must import shared navigation`)
    }
  })

  it("no client still renders the old, drifted student labels", () => {
    // The admin sidebar legitimately keeps its own "Online Bookstore" studio
    // label, so the check is scoped to the student navigation block.
    const sidebar = read("components/layout/LeftSidebar.tsx")
    const studentStart = sidebar.indexOf("MENU_LABELS.dashboard")
    const studentEnd = sidebar.indexOf("MENU_LABELS.codingPractice")
    assert.ok(studentStart > -1 && studentEnd > studentStart, "student nav block must exist")
    const studentNav = sidebar.slice(studentStart, studentEnd)
    assert.doesNotMatch(studentNav, /Online Bookstore/)
    assert.match(studentNav, /MENU_LABELS\.book/)
    assert.match(studentNav, /MENU_LABELS\.questionAnswer/)

    for (const file of [
      "components/layout/MobileDrawer.tsx",
      "apps/mobile/src/components/shell/MobileDrawer.tsx",
    ]) {
      const source = read(file)
      assert.doesNotMatch(source, /Online Bookstore/, `${file} must not hardcode "Online Bookstore"`)
      assert.doesNotMatch(source, /Q&A in Hindi/, `${file} must not list a separate Hindi Q&A item`)
    }
  })

  it("Q&A is a first-class destination in both shells", () => {
    assert.match(read("components/layout/MobileDrawer.tsx"), /MENU_PATHS\.questionAnswer/)
    assert.match(read("components/layout/LeftSidebar.tsx"), /MENU_PATHS\.questionAnswer/)
    assert.match(read("apps/mobile/src/components/shell/MobileDrawer.tsx"), /MENU_PATHS\.questionAnswer/)
  })

  it("policy links are no longer part of the app navigation drawer", () => {
    const webDrawer = read("components/layout/MobileDrawer.tsx")
    assert.doesNotMatch(webDrawer, /Policies &amp; Help/)
    assert.doesNotMatch(webDrawer, /Terms & Conditions/)
    assert.doesNotMatch(webDrawer, /Refund Policy/)
  })
})
