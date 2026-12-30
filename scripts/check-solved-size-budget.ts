/**
 * Automated HTML & RSC gzip size budget check for solved PYQ papers.
 * Enforces that each paper's compressed HTML and RSC stay <= the original
 * SolvedPaperClient baseline. Fails with exit 1 if exceeded — never raises limits.
 *
 * Usage:
 *   npx tsx scripts/check-solved-size-budget.ts
 */
import fs from "node:fs"
import path from "node:path"
import { gzipSync } from "node:zlib"

interface Budget {
  slug: string
  maxHtmlGzBytes: number
  maxRscGzBytes: number
}

// Original SolvedPaperClient baseline (measured before Server Component refactor).
const BASELINE_BUDGETS: Budget[] = [
  {
    slug: "67th-bpsc-prelims-solved",
    maxHtmlGzBytes: Math.round(230.1 * 1024),
    maxRscGzBytes: Math.round(79.6 * 1024),
  },
  {
    slug: "71st-bpsc-prelims-solved",
    maxHtmlGzBytes: Math.round(254.5 * 1024),
    maxRscGzBytes: Math.round(85.7 * 1024),
  },
]

const buildDir = path.resolve(process.cwd(), ".next/server/app/pyqs")

function kb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`
}

let failed = false
console.log("=== SOLVED PAPER SIZE BUDGET CHECK (gzip vs SolvedPaperClient baseline) ===")
console.log("Paper | HTML gz | Limit | RSC gz | Limit | Status")
console.log("---|---:|---:|---:|---:|---")

for (const b of BASELINE_BUDGETS) {
  const htmlPath = path.join(buildDir, `${b.slug}.html`)
  const rscPath = path.join(buildDir, `${b.slug}.rsc`)
  if (!fs.existsSync(htmlPath) || !fs.existsSync(rscPath)) {
    console.log(`${b.slug} | MISSING | ${kb(b.maxHtmlGzBytes)} | MISSING | ${kb(b.maxRscGzBytes)} | FAIL (run next build first)`)
    failed = true
    continue
  }
  const htmlGz = gzipSync(fs.readFileSync(htmlPath), { level: 9 }).byteLength
  const rscGz = gzipSync(fs.readFileSync(rscPath), { level: 9 }).byteLength
  const ok = htmlGz <= b.maxHtmlGzBytes && rscGz <= b.maxRscGzBytes
  if (!ok) failed = true
  console.log(
    `${b.slug} | ${kb(htmlGz)} | ${kb(b.maxHtmlGzBytes)} | ${kb(rscGz)} | ${kb(b.maxRscGzBytes)} | ${ok ? "PASS" : "FAIL"}`
  )
}

if (failed) {
  console.error("\nSIZE BUDGET CHECK: FAIL")
  process.exit(1)
}
console.log("\nSIZE BUDGET CHECK: PASS")
