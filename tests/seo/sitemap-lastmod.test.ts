import { describe, it, beforeEach, afterEach } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

import { prisma } from "@/lib/prisma"
import { CONTENT_DATES, sitemapLastMod, toSitemapDate } from "@/lib/seo/content-dates"
import { generateMetadata as generateSolvedMetadata } from "@/app/(dashboard)/pyqs/[examId]/page"
import { generateMetadata as generate70thSetMetadata } from "@/app/question-answer/70th-bpsc-prelims/[set]/page"
import { generateMetadata as generate71stSetMetadata } from "@/app/question-answer/71st-bpsc-prelims/[set]/page"

const ROOT = process.cwd()
const BASE = "https://aspirantbook.com"

const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf-8")
const iso = (d: Date | string | undefined) =>
  d ? new Date(d).toISOString() : undefined

describe("sitemap lastmod uses verified/real dates (never request time)", () => {
  const savedSiteUrl = process.env.NEXT_PUBLIC_SITE_URL

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = BASE
  })

  afterEach(() => {
    if (savedSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL
    else process.env.NEXT_PUBLIC_SITE_URL = savedSiteUrl
  })

  it("omits lastModified for missing/invalid dates instead of fabricating a date", () => {
    assert.deepEqual(sitemapLastMod(undefined), {})
    assert.deepEqual(sitemapLastMod(null), {})
    assert.deepEqual(sitemapLastMod("not-a-date"), {})
    assert.equal(toSitemapDate("not-a-date"), undefined)
    assert.equal(toSitemapDate("2026-01-02T03:04:05.000Z")?.toISOString(), "2026-01-02T03:04:05.000Z")
  })

  it("has no new Date() call in either sitemap source", () => {
    for (const rel of ["app/sitemap.ts", "app/question-answer/sitemap.ts"]) {
      const src = read(rel)
      assert.equal(/new Date\s*\(/.test(src), false, `${rel} must not fabricate lastmod with new Date()`)
    }
  })

  it("uses content dates for static routes and real DB timestamps for dynamic entries", async () => {
    const sitemapModule = await import("@/app/sitemap")
    const sitemap = sitemapModule.default

    const courseDate = new Date("2026-03-01T10:00:00.000Z")
    const tutorialDate = new Date("2026-04-02T11:00:00.000Z")
    const bookDate = new Date("2026-05-03T12:00:00.000Z")
    const seriesDate = new Date("2026-06-04T13:00:00.000Z")
    const quizDate = new Date("2026-07-05T14:00:00.000Z")
    const categoryDate = new Date("2026-08-06T15:00:00.000Z")
    const paperDate = new Date("2026-09-07T16:00:00.000Z")

    const orig = {
      course: prisma.course.findMany,
      book: prisma.book.findMany,
      series: prisma.examSeries.findMany,
      test: prisma.examTest.findMany,
      pyqCat: prisma.pyqCategory.findMany,
      pyqPaper: prisma.pyqPaper.findMany,
      solvedFindMany: prisma.solvedPaper.findMany,
      solvedCount: prisma.solvedPaper.count,
    }

    try {
      ;(prisma.course.findMany as any) = async (args: any) => {
        if (args?.select?.chapters) {
          return [
            {
              slug: "tut-1",
              updatedAt: tutorialDate,
              chapters: [
                {
                  lessons: [
                    { id: "l1", title: "Lesson One", externalId: "ext-1", createdAt: new Date("2026-01-01") },
                    { id: "l2", title: "Lesson Two", externalId: "ext-2", createdAt: new Date("2026-01-02") },
                  ],
                },
              ],
            },
          ]
        }
        return [
          { slug: "course-1", updatedAt: courseDate },
          { slug: "tut-1", updatedAt: tutorialDate },
        ]
      }
      ;(prisma.book.findMany as any) = async () => [
        {
          id: "book-1",
          slug: "book-1",
          title: "Book One",
          status: "published",
          price: 100,
          originalPrice: 200,
          salesCount: 0,
          data: {},
          createdAt: bookDate,
          updatedAt: bookDate,
        },
      ]
      ;(prisma.examSeries.findMany as any) = async () => [
        { slug: "series-1", updatedAt: seriesDate },
      ]
      ;(prisma.examTest.findMany as any) = async () => [
        { id: "quiz-1", title: "Quiz One", updatedAt: quizDate },
      ]
      ;(prisma.pyqCategory.findMany as any) = async () => [
        { slug: "cat-1", updatedAt: categoryDate },
      ]
      ;(prisma.pyqPaper.findMany as any) = async () => [
        {
          slug: "paper-1",
          year: 2024,
          subject: "GS",
          status: "PUBLISHED",
          updatedAt: paperDate,
          category: { slug: "cat-1" },
        },
      ]
      ;(prisma.solvedPaper.findMany as any) = async () => []
      ;(prisma.solvedPaper.count as any) = async () => 0

      const entries = await sitemap()
      const byPath = new Map(entries.map((e) => [new URL(e.url).pathname, e]))

      assert.equal(iso(byPath.get("/")?.lastModified), CONTENT_DATES.home)
      assert.equal(iso(byPath.get("/about")?.lastModified), CONTENT_DATES.about)
      assert.equal(iso(byPath.get("/pricing")?.lastModified), CONTENT_DATES.pricing)
      assert.equal(iso(byPath.get("/privacy")?.lastModified), CONTENT_DATES.privacy)
      assert.equal(iso(byPath.get("/bpsc")?.lastModified), CONTENT_DATES.bpscHub)
      assert.equal(iso(byPath.get("/pyqs/70th-bpsc-prelims-solved")?.lastModified), CONTENT_DATES.pyq70thSolved)
      assert.equal(iso(byPath.get("/pyqs/71st-bpsc-prelims-solved")?.lastModified), CONTENT_DATES.pyq71stSolved)

      assert.equal(iso(byPath.get("/courses/course-1")?.lastModified), courseDate.toISOString())
      assert.equal(iso(byPath.get("/books/book-1")?.lastModified), bookDate.toISOString())
      assert.equal(iso(byPath.get("/test-series/series-1")?.lastModified), seriesDate.toISOString())
      assert.equal(iso(byPath.get("/current-affairs-quizzes/quiz-one")?.lastModified), quizDate.toISOString())
      assert.equal(iso(byPath.get("/tutorials/tut-1")?.lastModified), tutorialDate.toISOString())
      assert.equal(iso(byPath.get("/tutorials/tut-1/lesson-one-l1")?.lastModified), tutorialDate.toISOString())
      assert.equal(iso(byPath.get("/pyqs/cat-1")?.lastModified), categoryDate.toISOString())
      assert.equal(iso(byPath.get("/pyqs/cat-1/paper-1")?.lastModified), paperDate.toISOString())
    } finally {
      prisma.course.findMany = orig.course
      prisma.book.findMany = orig.book
      prisma.examSeries.findMany = orig.series
      prisma.examTest.findMany = orig.test
      prisma.pyqCategory.findMany = orig.pyqCat
      prisma.pyqPaper.findMany = orig.pyqPaper
      prisma.solvedPaper.findMany = orig.solvedFindMany
      prisma.solvedPaper.count = orig.solvedCount
    }
  })

  it("uses per-exam/year question max(updatedAt) in the Q&A sitemap and stable BPSC set dates", async () => {
    const qaSitemapModule = await import("@/app/question-answer/sitemap")
    const qaSitemap = qaSitemapModule.default
    const origFindMany = prisma.contentEngineQuestion.findMany
    const origGroupBy = prisma.contentEngineQuestion.groupBy

    const examUpdated = new Date("2026-02-10T08:00:00.000Z")
    const yearUpdated = new Date("2026-02-11T09:00:00.000Z")
    const questionUpdated = new Date("2026-02-12T10:00:00.000Z")

    try {
      ;(prisma.contentEngineQuestion.findMany as any) = async () => [
        {
          exam: "BPSC",
          sub: "Modern India",
          slug: "abcd1234-sample-question",
          updatedAt: questionUpdated,
        },
      ]
      ;(prisma.contentEngineQuestion.groupBy as any) = async (args: any) => {
        if (args.by.length === 1 && args.by[0] === "exam") {
          return [{ exam: "BPSC", _max: { updatedAt: examUpdated } }]
        }
        return [{ exam: "BPSC", year: "2024", _max: { updatedAt: yearUpdated } }]
      }

      const entries = await qaSitemap()
      const byPath = new Map(entries.map((e) => [new URL(e.url).pathname, e]))

      assert.equal(
        iso(byPath.get("/question-answer")?.lastModified),
        CONTENT_DATES.questionAnswerHub
      )
      assert.equal(
        iso(byPath.get("/question-answer/71st-bpsc-prelims/set-1")?.lastModified),
        CONTENT_DATES.bpsc71stPracticeSets
      )
      assert.equal(
        iso(byPath.get("/question-answer/70th-bpsc-prelims/set-15")?.lastModified),
        CONTENT_DATES.bpsc70thPracticeSets
      )
      assert.equal(iso(byPath.get("/question-answer/bpsc")?.lastModified), examUpdated.toISOString())
      assert.equal(
        iso(byPath.get("/question-answer/bpsc/2024")?.lastModified),
        yearUpdated.toISOString()
      )
      assert.equal(
        iso(byPath.get("/question-answer/bpsc/modern-india/abcd1234-sample-question")?.lastModified),
        questionUpdated.toISOString()
      )

      // Second call returns identical dates (not request time).
      const entries2 = await qaSitemap()
      const byPath2 = new Map(entries2.map((e) => [new URL(e.url).pathname, e]))
      assert.equal(
        iso(byPath2.get("/question-answer")?.lastModified),
        iso(byPath.get("/question-answer")?.lastModified)
      )
    } finally {
      prisma.contentEngineQuestion.findMany = origFindMany
      prisma.contentEngineQuestion.groupBy = origGroupBy
    }
  })
})

describe("BPSC solved pages expose complete social metadata", () => {
  it("emits page-specific OG/Twitter metadata and canonical for solved papers and practice sets", async () => {
    const savedSiteUrl = process.env.NEXT_PUBLIC_SITE_URL
    const origFindUnique = prisma.solvedPaper.findUnique
    process.env.NEXT_PUBLIC_SITE_URL = BASE
    ;(prisma.solvedPaper as any).findUnique = async () => null
    try {
      const pages = [
        await generateSolvedMetadata({ params: Promise.resolve({ examId: "70th-bpsc-prelims-solved" }) }),
        await generateSolvedMetadata({ params: Promise.resolve({ examId: "71st-bpsc-prelims-solved" }) }),
        await generate70thSetMetadata({ params: Promise.resolve({ set: "set-1" }) }),
        await generate71stSetMetadata({ params: Promise.resolve({ set: "set-15" }) }),
      ]
      for (const m of pages) {
        assert.ok(m.openGraph?.title, "openGraph.title must be set")
        assert.ok(m.openGraph?.images && (m.openGraph.images as unknown[]).length > 0, "openGraph.images must be set")
        assert.equal((m.twitter as { card?: string } | undefined)?.card, "summary_large_image")
        assert.equal(m.robots, "index, follow")
      }
      const m70 = pages[0]
      assert.equal(m70.openGraph?.title, "70th BPSC Prelims — Answers & Detailed Solutions")
      assert.equal(m70.openGraph?.url, `${BASE}/pyqs/70th-bpsc-prelims-solved`)
    } finally {
      prisma.solvedPaper.findUnique = origFindUnique
      if (savedSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL
      else process.env.NEXT_PUBLIC_SITE_URL = savedSiteUrl
    }
  })

  it("emits LearningResource JSON-LD on both solved-paper routes", () => {
    for (const rel of ["app/(dashboard)/pyqs/[examId]/page.tsx"]) {
      const src = read(rel)
      assert.match(src, /buildLearningResourceJsonLd/)
      assert.match(src, /LearningResource|buildLearningResourceJsonLd/)
      assert.match(src, /schemas=\{\[breadcrumbJsonLd, learningResourceJsonLd\]\}/)
      assert.match(src, /export const revalidate = 3600/)
    }
  })
})

describe("crawlable BPSC internal links", () => {
  it("links /bpsc from the homepage (standard anchor) and footer", () => {
    const home = read("app/page.tsx")
    assert.match(home, /label: "BPSC", href: "\/bpsc"/)
    assert.match(home, /<Link[\s\S]*?href=\{chip\.href\}/)
    assert.match(read("components/layout/Footer.tsx"), /href="\/bpsc"/)
  })

  it("links BPSC hub, solved papers and practice sets from the Q&A hub and exam hub", () => {
    const qaRoot = read("app/question-answer/page.tsx")
    assert.match(qaRoot, /href="\/bpsc"/)
    assert.match(qaRoot, /href="\/pyqs\/71st-bpsc-prelims-solved"/)
    assert.match(qaRoot, /href="\/pyqs\/70th-bpsc-prelims-solved"/)

    const examHub = read("app/question-answer/[exam]/page.tsx")
    assert.match(examHub, /href="\/bpsc"/)
    assert.match(examHub, /href="\/pyqs\/71st-bpsc-prelims-solved"/)
    assert.match(examHub, /href="\/pyqs\/70th-bpsc-prelims-solved"/)
    assert.match(examHub, /href="\/question-answer\/71st-bpsc-prelims\/set-1"/)
    assert.match(examHub, /href="\/question-answer\/70th-bpsc-prelims\/set-1"/)
  })

  it("links siblings, /bpsc and BPSC Q&A from solved-paper and set views", () => {
    const client = read("components/pyqs/solved/SolvedPaperClient.tsx")
    assert.match(client, /href="\/bpsc"/)
    assert.match(client, /siblingPaperHref/)
    assert.match(client, /\/question-answer\/\$\{practiceSetBase\}\/set-1/)
    assert.match(client, /href="\/question-answer\/bpsc"/)

    for (const rel of [
      "components/question-answer/Bpsc70thSetView.tsx",
      "components/question-answer/Bpsc71stSetView.tsx",
    ]) {
      assert.match(read(rel), /href="\/bpsc"/)
    }
  })
})
