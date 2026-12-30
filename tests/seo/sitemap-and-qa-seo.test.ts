import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { describe, it } from "node:test"
import { prisma } from "@/lib/prisma"
import {
  matchValueBySlug,
  parseBpscSetSlug,
  slugify,
} from "@/lib/modules/content-engine/paths"
import {
  resolveExamBySlug,
  resolveSubjectBySlug,
  resolveTopicBySlug,
} from "@/lib/modules/content-engine/db-service"
import robots from "@/app/robots"
import qaSitemap from "@/app/question-answer/sitemap"
import { generateMetadata as generateSolvedMetadata } from "@/app/(dashboard)/pyqs/[examId]/page"
import { generateMetadata as generate70thSetMetadata } from "@/app/question-answer/70th-bpsc-prelims/[set]/page"
import { generateMetadata as generate71stSetMetadata } from "@/app/question-answer/71st-bpsc-prelims/[set]/page"

const ROOT = process.cwd()

describe("Slash-containing exam/subject/topic slug resolution", () => {
  it("matches RAS/RTS, UDA/LDA, UPRO/ARO, and UPRO/RRO from slugified URL segments", () => {
    const exams = ["BPSC", "IAS", "RAS/RTS", "UDA/LDA", "UPRO/ARO", "UPRO/RRO"]
    assert.equal(matchValueBySlug(exams, "ras-rts"), "RAS/RTS")
    assert.equal(matchValueBySlug(exams, "uda-lda"), "UDA/LDA")
    assert.equal(matchValueBySlug(exams, "upro-aro"), "UPRO/ARO")
    assert.equal(matchValueBySlug(exams, "upro-rro"), "UPRO/RRO")
    assert.equal(matchValueBySlug(exams, "RAS-RTS"), "RAS/RTS")
    assert.equal(matchValueBySlug(exams, "bpsc"), "BPSC")
    assert.equal(matchValueBySlug(exams, "unknown-exam"), null)
  })

  it("resolves slash-containing exams, subjects, and topics via DB groupBy helpers", async () => {
    const origGroupBy = prisma.contentEngineQuestion.groupBy
    try {
      let lastWhere: any = null
      ;(prisma.contentEngineQuestion as any).groupBy = async (args: any) => {
        lastWhere = args.where
        if (args.by[0] === "exam") {
          return [{ exam: "BPSC" }, { exam: "RAS/RTS" }, { exam: "UDA/LDA" }, { exam: "UPRO/ARO" }, { exam: "UPRO/RRO" }]
        }
        if (args.by[0] === "sub") {
          return [{ sub: "Modern India" }, { sub: "Polity & Governance" }]
        }
        if (args.by[0] === "top") {
          return [{ top: "Socio-Religious Reforms" }]
        }
        return []
      }

      assert.equal(await resolveExamBySlug("ras-rts"), "RAS/RTS")
      assert.equal(await resolveExamBySlug("uda-lda"), "UDA/LDA")
      assert.equal(await resolveExamBySlug("upro-aro"), "UPRO/ARO")
      assert.equal(await resolveExamBySlug("upro-rro"), "UPRO/RRO")
      assert.equal(await resolveExamBySlug("non-existent"), null)

      assert.equal(await resolveExamBySlug("ras-rts", { requireHindi: true }), "RAS/RTS")
      assert.deepEqual(lastWhere.translations, { some: { lang: "hi" } })

      assert.equal(await resolveSubjectBySlug("RAS/RTS", "polity-governance"), "Polity & Governance")
      assert.equal(await resolveTopicBySlug("RAS/RTS", "Modern India", "socio-religious-reforms"), "Socio-Religious Reforms")
    } finally {
      prisma.contentEngineQuestion.groupBy = origGroupBy
    }
  })

  it("wires resolveExamBySlug, canonicals, robots, and JSON-LD into all English and Hindi Q&A hub routes", () => {
    const files = [
      "app/question-answer/[exam]/page.tsx",
      "app/question-answer/[exam]/[subject]/page.tsx",
      "app/question-answer/[exam]/[subject]/topic/[topic]/page.tsx",
      "app/question-answer/hi/[exam]/page.tsx",
      "app/question-answer/hi/[exam]/[subject]/page.tsx",
      "app/question-answer/hi/[exam]/[subject]/topic/[topic]/page.tsx",
    ]
    for (const rel of files) {
      const src = fs.readFileSync(path.join(ROOT, rel), "utf-8")
      assert.match(src, /resolveExamBySlug/, `${rel} must use resolveExamBySlug`)
      assert.match(src, /alternates:\s*\{\s*canonical\s*\}/, `${rel} must emit canonical URL`)
      assert.match(src, /robots:/, `${rel} must emit robots metadata`)
      assert.match(src, /SeoJsonLd/, `${rel} must render SeoJsonLd BreadcrumbList`)
      assert.match(src, /buildBreadcrumbListJsonLd/, `${rel} must build BreadcrumbList JSON-LD`)
      assert.equal(
        /\|\s*AspirantBook/.test(src),
        false,
        `${rel} must not hardcode '| AspirantBook' because app/layout.tsx template appends it`
      )
    }
  })
})

describe("BPSC practice-set canonical slug validation", () => {
  it("accepts canonical set-1..set-15, flags leading zeros and casing as non-canonical, and rejects out-of-range values", () => {
    assert.deepEqual(parseBpscSetSlug("set-1", 15), { setNumber: 1, isCanonical: true })
    assert.deepEqual(parseBpscSetSlug("set-15", 15), { setNumber: 15, isCanonical: true })
    assert.deepEqual(parseBpscSetSlug("set-01", 15), { setNumber: 1, isCanonical: false })
    assert.deepEqual(parseBpscSetSlug("set-007", 15), { setNumber: 7, isCanonical: false })
    assert.deepEqual(parseBpscSetSlug("SET-1", 15), { setNumber: 1, isCanonical: false })
    assert.deepEqual(parseBpscSetSlug("set-0", 15), null)
    assert.deepEqual(parseBpscSetSlug("set-16", 15), null)
    assert.deepEqual(parseBpscSetSlug("set-abc", 15), null)
  })

  it("redirects non-canonical set slugs via permanentRedirect in both 70th and 71st routes", () => {
    for (const rel of [
      "app/question-answer/70th-bpsc-prelims/[set]/page.tsx",
      "app/question-answer/71st-bpsc-prelims/[set]/page.tsx",
    ]) {
      const src = fs.readFileSync(path.join(ROOT, rel), "utf-8")
      assert.match(src, /parseBpscSetSlug/, `${rel} must use parseBpscSetSlug`)
      assert.match(src, /permanentRedirect\(canonicalPath\)/, `${rel} must permanently redirect non-canonical set slugs`)
      assert.match(src, /SeoJsonLd/, `${rel} must emit SeoJsonLd`)
      assert.equal(/\|\s*AspirantBook/.test(src), false, `${rel} must not hardcode '| AspirantBook'`)
    }
  })

  it("emits self-referencing canonicals, index/follow robots, and clean titles without duplicate AspirantBook suffix", async () => {
    const savedSiteUrl = process.env.NEXT_PUBLIC_SITE_URL
    const origFindUnique = prisma.solvedPaper.findUnique
    process.env.NEXT_PUBLIC_SITE_URL = "https://aspirantbook.com"
    ;(prisma.solvedPaper as any).findUnique = async () => null
    try {
      const m70Solved = await generateSolvedMetadata({ params: Promise.resolve({ examId: "70th-bpsc-prelims-solved" }) })
      assert.equal(m70Solved.alternates?.canonical, "https://aspirantbook.com/pyqs/70th-bpsc-prelims-solved")
      assert.equal(m70Solved.robots, "index, follow")
      assert.equal(String(m70Solved.title).includes("AspirantBook"), false)

      const m71Solved = await generateSolvedMetadata({ params: Promise.resolve({ examId: "71st-bpsc-prelims-solved" }) })
      assert.equal(m71Solved.alternates?.canonical, "https://aspirantbook.com/pyqs/71st-bpsc-prelims-solved")
      assert.equal(m71Solved.robots, "index, follow")
      assert.equal(String(m71Solved.title).includes("AspirantBook"), false)

      const m70Set = await generate70thSetMetadata({ params: Promise.resolve({ set: "set-1" }) })
      assert.equal(m70Set.alternates?.canonical, "https://aspirantbook.com/question-answer/70th-bpsc-prelims/set-1")
      assert.equal(m70Set.robots, "index, follow")
      assert.equal(String(m70Set.title).includes("AspirantBook"), false)

      // Leading zero metadata still points canonical at /set-1
      const m70LeadingZero = await generate70thSetMetadata({ params: Promise.resolve({ set: "set-01" }) })
      assert.equal(m70LeadingZero.alternates?.canonical, "https://aspirantbook.com/question-answer/70th-bpsc-prelims/set-1")

      const m71Set = await generate71stSetMetadata({ params: Promise.resolve({ set: "set-15" }) })
      assert.equal(m71Set.alternates?.canonical, "https://aspirantbook.com/question-answer/71st-bpsc-prelims/set-15")
      assert.equal(m71Set.robots, "index, follow")
      assert.equal(String(m71Set.title).includes("AspirantBook"), false)

      const mInvalid = await generate71stSetMetadata({ params: Promise.resolve({ set: "set-16" }) })
      assert.deepEqual(mInvalid.robots, { index: false, follow: true })
    } finally {
      prisma.solvedPaper.findUnique = origFindUnique
      if (savedSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL
      else process.env.NEXT_PUBLIC_SITE_URL = savedSiteUrl
    }
  })
})

describe("Robots and sitemaps coverage", () => {
  it("excludes Hindi Q&A sitemap from robots.txt while keeping the route and legacy redirect intact", () => {
    const savedSiteUrl = process.env.NEXT_PUBLIC_SITE_URL
    process.env.NEXT_PUBLIC_SITE_URL = "https://aspirantbook.com"
    try {
      const config = robots()
      const sitemaps = Array.isArray(config.sitemap) ? config.sitemap : [config.sitemap]
      assert.ok(sitemaps.includes("https://aspirantbook.com/sitemap.xml"))
      assert.ok(sitemaps.includes("https://aspirantbook.com/question-answer/sitemap.xml"))
      assert.equal(sitemaps.includes("https://aspirantbook.com/question-answer/hi/sitemap.xml"), false)
      assert.equal(fs.existsSync(path.join(ROOT, "app/question-answer/hi/sitemap.ts")), true)

      const redirects = JSON.parse(fs.readFileSync(path.join(ROOT, "config/legacy-redirects.json"), "utf-8"))
      assert.ok(
        redirects.some(
          (r: { source: string; destination: string; permanent: boolean }) =>
            r.source === "/hi/question-answer/:path*" &&
            r.destination === "/question-answer/hi/:path*" &&
            r.permanent === true
        )
      )
    } finally {
      if (savedSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL
      else process.env.NEXT_PUBLIC_SITE_URL = savedSiteUrl
    }
  })

  it("includes both BPSC solved-paper routes and /bpsc exactly once in app/sitemap.ts", async () => {
    const sitemapSrc = fs.readFileSync(path.join(ROOT, "app/sitemap.ts"), "utf-8")
    assert.equal(sitemapSrc.split("${baseUrl}/bpsc`").length - 1, 1, "/bpsc must appear exactly once in app/sitemap.ts")
    assert.match(sitemapSrc, /listPublishedSolvedPapers/, "app/sitemap.ts must load solved papers dynamically")
    const origFindMany = prisma.solvedPaper.findMany
    const origCount = prisma.solvedPaper.count
    try {
      ;(prisma.solvedPaper as any).findMany = async () => []
      ;(prisma.solvedPaper as any).count = async () => 0
      const { listPublishedSolvedPapers } = await import("@/lib/pyqs/solved-metadata")
      const solved = await listPublishedSolvedPapers()
      for (const route of ["71st-bpsc-prelims-solved", "70th-bpsc-prelims-solved"]) {
        const count = solved.filter((p) => p.slug === route).length
        assert.equal(count, 1, `${route} must appear exactly once in solved sitemap entries`)
      }
    } finally {
      prisma.solvedPaper.findMany = origFindMany
      prisma.solvedPaper.count = origCount
    }
  })

  it("emits all 30 BPSC practice-set URLs plus slash-exam hubs in /question-answer/sitemap.xml", async () => {
    const savedSiteUrl = process.env.NEXT_PUBLIC_SITE_URL
    process.env.NEXT_PUBLIC_SITE_URL = "https://aspirantbook.com"
    const origFindMany = prisma.contentEngineQuestion.findMany
    const origGroupBy = prisma.contentEngineQuestion.groupBy
    try {
      ;(prisma.contentEngineQuestion as any).findMany = async () => [
        { exam: "RAS/RTS", sub: "Modern India", slug: "abcd1234-test-question", updatedAt: new Date("2026-01-01") },
      ]
      ;(prisma.contentEngineQuestion as any).groupBy = async (args: any) => {
        if (args.by.length === 1 && args.by[0] === "exam") {
          return [{ exam: "RAS/RTS" }, { exam: "UDA/LDA" }, { exam: "UPRO/ARO" }, { exam: "UPRO/RRO" }]
        }
        return [{ exam: "RAS/RTS", year: "1999" }]
      }

      const entries = await qaSitemap()
      const urls = entries.map((e) => e.url)
      assert.equal(new Set(urls).size, urls.length, "Q&A sitemap must not emit duplicate URLs")

      for (const prefix of ["71st-bpsc-prelims", "70th-bpsc-prelims"]) {
        for (let i = 1; i <= 15; i++) {
          assert.ok(
            urls.includes(`https://aspirantbook.com/question-answer/${prefix}/set-${i}`),
            `Missing ${prefix}/set-${i} in Q&A sitemap`
          )
        }
      }

      for (const exam of ["RAS/RTS", "UDA/LDA", "UPRO/ARO", "UPRO/RRO"]) {
        assert.ok(urls.includes(`https://aspirantbook.com/question-answer/${slugify(exam)}`))
      }
      assert.ok(urls.includes("https://aspirantbook.com/question-answer/ras-rts/1999"))
      assert.ok(urls.includes("https://aspirantbook.com/question-answer/ras-rts/modern-india/abcd1234-test-question"))
    } finally {
      prisma.contentEngineQuestion.findMany = origFindMany
      prisma.contentEngineQuestion.groupBy = origGroupBy
      if (savedSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL
      else process.env.NEXT_PUBLIC_SITE_URL = savedSiteUrl
    }
  })

  it("removes hardcoded '| AspirantBook' suffixes from Q&A and solved-paper route files", () => {
    const files = [
      "app/question-answer/page.tsx",
      "app/question-answer/hi/page.tsx",
      "app/question-answer/[exam]/[subject]/[slug]/page.tsx",
      "app/question-answer/hi/[exam]/[subject]/[slug]/page.tsx",
      "app/(dashboard)/pyqs/[examId]/page.tsx",
      "app/(dashboard)/pyqs/[examId]/hi/page.tsx",
    ]
    for (const rel of files) {
      const src = fs.readFileSync(path.join(ROOT, rel), "utf-8")
      assert.equal(/\|\s*AspirantBook/.test(src), false, `${rel} must not contain hardcoded '| AspirantBook'`)
    }
  })
})
