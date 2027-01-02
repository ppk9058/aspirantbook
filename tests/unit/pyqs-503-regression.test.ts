import assert from "node:assert/strict"
import { describe, it } from "node:test"
import fs from "node:fs"
import path from "node:path"
import * as React from "react"
import { isValidElement, type ReactElement, type ReactNode } from "react"
import { BrowseBySubjectGrid } from "@/components/pyqs/solved/BrowseBySubjectGrid"
import type { SubjectCardSummary } from "@/lib/pyqs/subject-index"

function collectElements(node: ReactNode, out: ReactElement[] = []): ReactElement[] {
  if (Array.isArray(node)) {
    for (const child of node) collectElements(child, out)
  } else if (isValidElement(node)) {
    out.push(node)
    const props = node.props as { children?: ReactNode }
    if (props.children !== undefined) collectElements(props.children, out)
  }
  return out
}

(globalThis as unknown as { React?: typeof React }).React = React

describe("PYQS 503 regression guards", () => {
  it("keeps Browse by Subject disabled until the 503 benchmark criterion passes", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "../../lib/pyqs/subject-index.ts"), "utf8")
    assert.match(source, /export const PYQS_BROWSE_BY_SUBJECT_ENABLED = false/)
  })

  it("skips auth middleware for public ISR subject/topic routes", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "../../middleware.ts"), "utf8")
    assert.equal(source.includes('"/pyqs/:path*"'), false)
  })

  it("keeps startup route preloading disabled to protect /api/ping", () => {
    const config = require("../../next.config.js") as {
      experimental?: { preloadEntriesOnStart?: boolean }
    }
    assert.equal(config.experimental?.preloadEntriesOnStart, false)
  })

  it("does not prefetch subject or topic links from the browse grid", () => {
    const subjects: SubjectCardSummary[] = [
      {
        slug: "general-science",
        name: "General Science",
        chipField: "topic",
        count: 42,
        chips: [{ slug: "plants", name: "Plants", count: 7 }],
      },
    ]
    const tree = BrowseBySubjectGrid({
      examSlug: "bpsc",
      examName: "BPSC",
      totalQuestions: 42,
      subjects,
    })
    const links = collectElements(tree).filter(
      (el) => typeof (el.props as { href?: unknown }).href === "string" &&
        String((el.props as { href: string }).href).includes("/subject/")
    )
    assert.equal(links.length, 2, "Expected subject + topic links")
    for (const link of links) {
      assert.equal(
        (link.props as { prefetch?: unknown }).prefetch,
        false,
        `Link ${(link.props as { href: string }).href} must disable prefetch`
      )
    }
  })
})
