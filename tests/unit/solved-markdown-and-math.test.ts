import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import path from "node:path"
import { formatSolvedMath } from "../../lib/pyqs/solved-math"
import { parseSolvedPaperMarkdown } from "../../lib/pyqs/solved-markdown"
import { validateSolvedPaperDocument } from "../../lib/pyqs/solved-schema"
import { mergePyqPapersWithSolved, type SolvedPaperEntry } from "../../lib/pyqs/solved-papers"
import { LEGACY_BOOTSTRAP_SLUGS, BootstrapGateError } from "../../lib/pyqs/solved-admin-service"

describe("solved-math (lightweight LaTeX-to-Unicode)", () => {
  it("converts common inline and display LaTeX expressions cleanly", () => {
    assert.equal(
      formatSolvedMath(String.raw`Evaluate \(\frac{(598 + 479)^2 - (598 - 479)^2}{598 \times 479}\)`),
      "Evaluate ((598 + 479)² - (598 - 479)²)/(598 × 479)"
    )
    assert.equal(
      formatSolvedMath(String.raw`\[ 2n-1=11 \Rightarrow \boxed{n=6} \]`),
      "2n-1=11 ⇒ n=6"
    )
    assert.equal(formatSolvedMath(String.raw`\(0.5^\circ\)`), "0.5°")
    assert.equal(formatSolvedMath("Plain text without math."), "Plain text without math.")
  })
})

describe("solved-markdown parser + template", () => {
  it("parses docs/templates/solved-paper-template.md with zero errors", () => {
    const templatePath = path.join(process.cwd(), "docs", "templates", "solved-paper-template.md")
    const md = readFileSync(templatePath, "utf-8")
    const parsed = parseSolvedPaperMarkdown(md, {
      slug: "sample-bpsc-prelims-solved",
      exam: "bpsc",
      stage: "PRELIMS",
      year: 2026,
      title: "Sample BPSC Prelims Solved Paper",
    })
    assert.deepEqual(parsed.parseErrors, [])
    assert.equal(parsed.document.questions.length, 2)
    assert.equal(parsed.tablesParsedCount, 1)
    assert.ok(parsed.latexConvertedCount >= 4)

    const validation = validateSolvedPaperDocument(parsed.document)
    assert.equal(validation.valid, true, validation.errors.join("; "))
  })

  it("reports errors when options or Answer line are missing", () => {
    const badMd = `
Q1. Broken question with only two options?
(A) One
(B) Two
`
    const parsed = parseSolvedPaperMarkdown(badMd, {
      slug: "bad-paper",
      exam: "bpsc",
      year: 2026,
      title: "Bad Paper",
    })
    assert.ok(parsed.parseErrors.some((e) => e.includes("at least 4 options")))
    assert.ok(parsed.parseErrors.some((e) => e.includes("missing valid Answer")))
  })
})

describe("dynamic /pyqs merge & bootstrap gate", () => {
  it("requires all 5 legacy papers (67th–71st) in bootstrap gate", () => {
    assert.deepEqual([...LEGACY_BOOTSTRAP_SLUGS], [
      "67th-bpsc-prelims-solved",
      "68th-bpsc-prelims-solved",
      "69th-bpsc-prelims-solved",
      "70th-bpsc-prelims-solved",
      "71st-bpsc-prelims-solved",
    ])
    const err = new BootstrapGateError(["67th-bpsc-prelims-solved"])
    assert.match(err.message, /67th–71st/)
    assert.deepEqual(err.missingSlugs, ["67th-bpsc-prelims-solved"])
  })

  it("merges newly published DB-backed paper (not in registry) onto /pyqs PDF card", () => {
    const dynamicEntry: SolvedPaperEntry = {
      slug: "65th-bpsc-prelims-solved",
      examSlug: "bpsc",
      examName: "BPSC",
      year: 2019,
      stage: "PRELIMS",
      title: "65th BPSC Prelims Solved Paper",
      shortTitle: "65th BPSC Prelims",
      description: "Published via admin UI with no deploy.",
      href: "/pyqs/65th-bpsc-prelims-solved",
      answerKeyHref: "/pyqs/65th-bpsc-prelims-solved#quick-revision-key",
      pdfDownloadUrl: "/api/pyqs/solved/65th-bpsc-prelims-solved/pdf",
      questionCount: 150,
      badgeLabel: "65th BPSC Prelims · Solved",
      isFree: true,
      answerKeyStatus: "FINAL",
    }
    const mockPdf = {
      id: "pdf-65",
      title: "65th BPSC Prelims Official Paper",
      slug: "65th-bpsc-prelims-2019",
      year: 2019,
      stage: "PRELIMS",
      category: { name: "BPSC", slug: "bpsc", badgeColor: null },
    }
    const cards = mergePyqPapersWithSolved([mockPdf], { solvedEntries: [dynamicEntry] })
    const match = cards.find((c) => c.paper?.id === "pdf-65")
    assert.ok(match)
    assert.equal(match.solved?.slug, "65th-bpsc-prelims-solved")
    assert.equal(match.solved?.href, "/pyqs/65th-bpsc-prelims-solved")
  })
})
