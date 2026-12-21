import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { formatLiveEndTime, isLiveWindowActive } from "../../lib/test-series/live-window"

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8")

test("Live test window formatting is timezone-stable (no hydration mismatch)", () => {
  const end = "2026-12-21T10:00:00.000Z" // 3:30 pm IST
  assert.equal(formatLiveEndTime(end), "3:30 pm")
  assert.equal(formatLiveEndTime(null), "")
  assert.equal(formatLiveEndTime("not-a-date"), "")
  assert.equal(isLiveWindowActive(end, Date.parse("2026-12-21T09:00:00.000Z")), true)
  assert.equal(isLiveWindowActive(end, Date.parse("2026-12-21T11:00:00.000Z")), false)
  assert.equal(isLiveWindowActive(null, Date.now()), false)

  const detail = read("app/(dashboard)/test-series/[id]/TestSeriesDetailClient.tsx")
  assert.ok(!detail.includes("toLocaleTimeString"), "Must not use runtime-default timezone formatting in the detail page")
  assert.ok(!detail.includes("const now = new Date()"), "Must not read the clock during render")
  assert.ok(detail.includes("isLiveWindowActive("), "Detail page must use the timezone-stable live window helper")
})
