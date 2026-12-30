import assert from "node:assert/strict"
import test from "node:test"
import { prisma } from "../../lib/prisma"
import {
  findSolvedPaperMeta,
  isSolvedPaperTableMissingError,
  listPublishedSolvedPapers,
} from "../../lib/pyqs/solved-metadata"
import {
  clearUnifiedSolvedPaperCache,
  loadSolvedPaperForRender,
} from "../../lib/pyqs/solved-paper-loader"
import { generateMetadata as generateSolvedMetadata } from "../../app/(dashboard)/pyqs/[examId]/page"
import { generateMetadata as generateHindiSolvedMetadata } from "../../app/(dashboard)/pyqs/[examId]/hi/page"

const origFindUnique = prisma.solvedPaper.findUnique
const origFindMany = prisma.solvedPaper.findMany
const origCount = prisma.solvedPaper.count
const origPhase = process.env.NEXT_PHASE
const origAwsBucket = process.env.AWS_S3_BUCKET_NAME
const origAwsKey = process.env.AWS_ACCESS_KEY_ID
const origAwsSecret = process.env.AWS_SECRET_ACCESS_KEY

function restoreEnvAndPrisma() {
  prisma.solvedPaper.findUnique = origFindUnique
  prisma.solvedPaper.findMany = origFindMany
  prisma.solvedPaper.count = origCount
  if (origPhase === undefined) delete process.env.NEXT_PHASE
  else process.env.NEXT_PHASE = origPhase
  if (origAwsBucket === undefined) delete process.env.AWS_S3_BUCKET_NAME
  else process.env.AWS_S3_BUCKET_NAME = origAwsBucket
  if (origAwsKey === undefined) delete process.env.AWS_ACCESS_KEY_ID
  else process.env.AWS_ACCESS_KEY_ID = origAwsKey
  if (origAwsSecret === undefined) delete process.env.AWS_SECRET_ACCESS_KEY
  else process.env.AWS_SECRET_ACCESS_KEY = origAwsSecret
  clearUnifiedSolvedPaperCache()
}

test("isSolvedPaperTableMissingError matches P2021 and 42P01 only", () => {
  assert.equal(isSolvedPaperTableMissingError({ code: "P2021" }), true)
  assert.equal(isSolvedPaperTableMissingError({ code: "42P01" }), true)
  assert.equal(isSolvedPaperTableMissingError({ meta: { code: "42P01" } }), true)
  assert.equal(
    isSolvedPaperTableMissingError(new Error('relation "SolvedPaper" does not exist')),
    true
  )
  assert.equal(isSolvedPaperTableMissingError(new Error("Connection timed out")), false)
  assert.equal(isSolvedPaperTableMissingError({ code: "P1001" }), false)
})

test("findSolvedPaperMeta falls back on P2021 or build phase, rethrows runtime DB errors", async () => {
  try {
    // P2021 -> fallback allowed
    ;(prisma.solvedPaper as any).findUnique = async () => {
      throw Object.assign(new Error("The table `public.SolvedPaper` does not exist"), { code: "P2021" })
    }
    const fb = await findSolvedPaperMeta("71st-bpsc-prelims-solved")
    assert.equal(fb?.fromFallback, true)
    assert.equal(fb?.status, "PUBLISHED")
    assert.equal(fb?.r2Key, null)

    // Runtime timeout -> MUST rethrow
    ;(prisma.solvedPaper as any).findUnique = async () => {
      throw new Error("Simulated DB timeout")
    }
    await assert.rejects(() => findSolvedPaperMeta("71st-bpsc-prelims-solved"), /Simulated DB timeout/)
    await assert.rejects(() => findSolvedPaperMeta("bpsc"), /Simulated DB timeout/)

    // generateMetadata must propagate the throw (never return "Paper Not Found")
    await assert.rejects(
      () => generateSolvedMetadata({ params: Promise.resolve({ examId: "71st-bpsc-prelims-solved" }) }),
      /Simulated DB timeout/
    )
    await assert.rejects(
      () => generateHindiSolvedMetadata({ params: Promise.resolve({ examId: "71st-bpsc-prelims-solved" }) }),
      /Simulated DB timeout/
    )

    // Build phase -> fallback allowed even for non-P2021 DB error
    process.env.NEXT_PHASE = "phase-production-build"
    const buildFb = await findSolvedPaperMeta("71st-bpsc-prelims-solved")
    assert.equal(buildFb?.fromFallback, true)
    assert.equal(buildFb?.r2Key, null)
  } finally {
    restoreEnvAndPrisma()
  }
})

test("listPublishedSolvedPapers rethrows runtime DB errors and never leaks DRAFT/ARCHIVED rows", async () => {
  try {
    // Runtime DB error -> MUST rethrow (sitemap must not silently drop published papers)
    ;(prisma.solvedPaper as any).findMany = async () => {
      throw new Error("Pool exhausted")
    }
    await assert.rejects(() => listPublishedSolvedPapers(), /Pool exhausted/)

    // P2021 -> fallback allowed
    ;(prisma.solvedPaper as any).findMany = async () => {
      throw Object.assign(new Error("missing table"), { code: "P2021" })
    }
    const p2021List = await listPublishedSolvedPapers()
    assert.equal(p2021List.length, 5)
    assert.ok(p2021List.every((p) => p.fromFallback))

    // Table has rows, but all are DRAFT/ARCHIVED -> return [] (never fall back to registry!)
    ;(prisma.solvedPaper as any).findMany = async () => []
    ;(prisma.solvedPaper as any).count = async () => 2
    const onlyDrafts = await listPublishedSolvedPapers()
    assert.deepEqual(onlyDrafts, [])

    // Brand-new empty table (0 total rows) -> fallback allowed
    ;(prisma.solvedPaper as any).count = async () => 0
    const emptyTable = await listPublishedSolvedPapers()
    assert.equal(emptyTable.length, 5)
  } finally {
    restoreEnvAndPrisma()
  }
})

test("loadSolvedPaperForRender throws when r2Key is set and R2 fails/unconfigured (even during build)", async () => {
  try {
    // Storage unconfigured + non-null r2Key -> MUST throw (even for 71st and during build!)
    delete process.env.AWS_S3_BUCKET_NAME
    delete process.env.AWS_ACCESS_KEY_ID
    delete process.env.AWS_SECRET_ACCESS_KEY
    process.env.NEXT_PHASE = "phase-production-build"

    await assert.rejects(
      () =>
        loadSolvedPaperForRender({
          slug: "71st-bpsc-prelims-solved",
          lang: "en",
          r2Key: "pyq-solved/71st-bpsc-prelims-solved/v1/en.json.gz",
        }),
      /not configured/i
    )

    // r2Key is null (pre-migration fallback) -> local .ts fallback allowed for EN
    const localPaper = await loadSolvedPaperForRender({
      slug: "71st-bpsc-prelims-solved",
      lang: "en",
      r2Key: null,
    })
    assert.equal(localPaper?.questions.length, 150)
  } finally {
    restoreEnvAndPrisma()
  }
})
