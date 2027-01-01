import { describe, it, afterEach } from "node:test"
import assert from "node:assert/strict"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { prisma } from "@/lib/prisma"
import { PUBLIC_CATALOGUE_PATHS } from "@/lib/cache/public-catalogue-cache"
import HindiQuestionAnswerHomePage from "@/app/question-answer/hi/page"

// tsx uses the classic JSX transform when running .tsx files directly
;(globalThis as typeof globalThis & { React: typeof React }).React = React

const origGroupBy = prisma.contentEngineQuestion.groupBy
const origFindMany = prisma.contentEngineQuestion.findMany
const origPhase = process.env.NEXT_PHASE

afterEach(() => {
  prisma.contentEngineQuestion.groupBy = origGroupBy
  prisma.contentEngineQuestion.findMany = origFindMany
  if (origPhase === undefined) delete process.env.NEXT_PHASE
  else process.env.NEXT_PHASE = origPhase
})

describe("/question-answer/hi build-phase fallback and post-deploy revalidation", () => {
  it("falls back to empty lists during NEXT_PHASE=phase-production-build when DB is unreachable", async () => {
    process.env.NEXT_PHASE = "phase-production-build"
    const dbErr = new Error("Can't reach database server at `db.build-placeholder.invalid:5432`")
    prisma.contentEngineQuestion.groupBy = (async () => {
      throw dbErr
    }) as typeof prisma.contentEngineQuestion.groupBy
    prisma.contentEngineQuestion.findMany = (async () => {
      throw dbErr
    }) as typeof prisma.contentEngineQuestion.findMany

    const element = await HindiQuestionAnswerHomePage()
    const html = renderToStaticMarkup(element)
    assert.match(html, /हिन्दी प्रश्नोत्तर अभी तैयार हो रहे हैं/)
  })

  it("rethrows DB errors during runtime / ISR revalidation (phase-production-server)", async () => {
    process.env.NEXT_PHASE = "phase-production-server"
    const dbErr = new Error("connection terminated unexpectedly")
    prisma.contentEngineQuestion.groupBy = (async () => {
      throw dbErr
    }) as typeof prisma.contentEngineQuestion.groupBy
    prisma.contentEngineQuestion.findMany = (async () => {
      throw dbErr
    }) as typeof prisma.contentEngineQuestion.findMany

    await assert.rejects(() => HindiQuestionAnswerHomePage(), /connection terminated unexpectedly/)
  })

  it("rethrows DB errors when NEXT_PHASE is unset", async () => {
    delete process.env.NEXT_PHASE
    const dbErr = new Error("connection timeout")
    prisma.contentEngineQuestion.groupBy = (async () => {
      throw dbErr
    }) as typeof prisma.contentEngineQuestion.groupBy
    prisma.contentEngineQuestion.findMany = (async () => {
      throw dbErr
    }) as typeof prisma.contentEngineQuestion.findMany

    await assert.rejects(() => HindiQuestionAnswerHomePage(), /connection timeout/)
  })

  it("is included in PUBLIC_CATALOGUE_PATHS for post-deploy health-check revalidation", () => {
    assert.ok(
      (PUBLIC_CATALOGUE_PATHS as readonly string[]).includes("/question-answer/hi"),
      "/question-answer/hi must be revalidated on the first healthy /api/health check after deploy"
    )
  })
})
