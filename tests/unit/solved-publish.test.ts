import assert from "node:assert/strict"
import test from "node:test"
import {
  extractDbHost,
  publishSolvedPaper,
  sha256Hex,
  type SolvedPaperDbClient,
  type SolvedPaperDbRecord,
  type SolvedR2Client,
} from "../../lib/pyqs/solved-publish"
import type { SolvedPaperDocument } from "../../lib/pyqs/solved-schema"

function makeSampleDoc(opts?: { completeHi?: boolean; partialHi?: boolean; version?: number }): SolvedPaperDocument {
  const hi = opts?.completeHi === true
  const partial = opts?.partialHi === true
  return {
    schemaVersion: 1,
    meta: {
      slug: "sample-test-paper",
      exam: "bpsc",
      stage: "PRELIMS",
      year: 2026,
      title: { en: "Sample Test Paper", ...(hi ? { hi: "नमूना परीक्षण पत्र" } : {}) },
      shortTitle: { en: "Sample 2026", ...(hi ? { hi: "नमूना 2026" } : {}) },
      languages: hi || partial ? ["en", "hi"] : ["en"],
      sourceType: "OFFICIAL",
      answerKeyStatus: "FINAL",
      contentVersion: opts?.version ?? 1,
      status: "DRAFT",
    },
    sections: [
      { code: "A", title: { en: "GS", ...(hi ? { hi: "सामान्य अध्ययन" } : {}) }, start: 1, end: 2, count: 2 },
    ],
    passages: [],
    questions: [
      {
        number: 1,
        sectionCode: "A",
        title: { en: "Q1 Title", ...(hi || partial ? { hi: "प्र1 शीर्षक" } : {}) },
        question: { en: "Capital of India?", ...(hi || partial ? { hi: "भारत की राजधानी?" } : {}) },
        options: [
          { letter: "A", text: { en: "Delhi", ...(hi || partial ? { hi: "दिल्ली" } : {}) } },
          { letter: "B", text: { en: "Mumbai", ...(hi || partial ? { hi: "मुंबई" } : {}) } },
          { letter: "C", text: { en: "Kolkata", ...(hi || partial ? { hi: "कोलकाता" } : {}) } },
          { letter: "D", text: { en: "Chennai", ...(hi || partial ? { hi: "चेन्नई" } : {}) } },
        ],
        correctAnswers: ["A"],
        correctAnswerDisplay: { en: "(A) Delhi", ...(hi || partial ? { hi: "(A) दिल्ली" } : {}) },
        isDeleted: false,
        isMultipleCorrect: false,
        explanation: [
          {
            heading: { en: "Explanation", ...(hi || partial ? { hi: "व्याख्या" } : {}) },
            paragraphs: [{ en: "New Delhi is the capital.", ...(hi || partial ? { hi: "नई दिल्ली राजधानी है।" } : {}) }],
          },
        ],
        optionNotes: [],
      },
      {
        number: 2,
        sectionCode: "A",
        title: { en: "Q2 Title", ...(hi ? { hi: "प्र2 शीर्षक" } : {}) },
        question: { en: "2 + 2 = ?", ...(hi ? { hi: "2 + 2 = ?" } : {}) },
        options: [
          { letter: "A", text: { en: "3", ...(hi ? { hi: "3" } : {}) } },
          { letter: "B", text: { en: "4", ...(hi ? { hi: "4" } : {}) } },
          { letter: "C", text: { en: "5", ...(hi ? { hi: "5" } : {}) } },
          { letter: "D", text: { en: "6", ...(hi ? { hi: "6" } : {}) } },
        ],
        correctAnswers: ["B"],
        correctAnswerDisplay: { en: "(B) 4", ...(hi ? { hi: "(B) 4" } : {}) },
        isDeleted: false,
        isMultipleCorrect: false,
        explanation: [],
        optionNotes: [],
      },
    ],
  }
}

function createMocks(opts?: { failPutAt?: number; failDbOnce?: boolean; existingRow?: SolvedPaperDbRecord | null }) {
  const objects = new Map<string, { body: Buffer; metadata: Record<string, string> }>()
  let putCalls = 0
  let dbCreates = 0
  let dbUpdates = 0
  let row: SolvedPaperDbRecord | null = opts?.existingRow ? { ...opts.existingRow } : null
  let shouldFailDb = opts?.failDbOnce === true

  const r2: SolvedR2Client = {
    bucket: "mock-r2-bucket",
    async headObject(key) {
      const obj = objects.get(key)
      if (!obj) return { exists: false }
      return { exists: true, sha256: obj.metadata.sha256, contentLength: obj.body.byteLength }
    },
    async putObjectIfNotExists(key, body, _ct, metadata) {
      putCalls += 1
      if (opts?.failPutAt && putCalls === opts.failPutAt) {
        throw new Error("Simulated R2 network failure")
      }
      if (objects.has(key)) {
        throw new Error(`Simulated IfNoneMatch 412 PreconditionFailed for ${key}`)
      }
      objects.set(key, { body: Buffer.from(body), metadata: { ...metadata } })
    },
    async getObject(key) {
      const obj = objects.get(key)
      if (!obj) throw new Error(`Missing ${key}`)
      return obj.body
    },
  }

  const db: SolvedPaperDbClient = {
    dbHost: "mock-db.internal:5432",
    async findBySlug(slug) {
      return row && row.slug === slug ? { ...row } : null
    },
    async create(data) {
      if (shouldFailDb) {
        shouldFailDb = false
        throw new Error("Simulated DB connection drop on create")
      }
      dbCreates += 1
      row = { ...data, id: "mock-id-1" }
      return { ...row }
    },
    async update(slug, data) {
      if (shouldFailDb) {
        shouldFailDb = false
        throw new Error("Simulated DB connection drop on update")
      }
      if (!row || row.slug !== slug) throw new Error("Row not found")
      dbUpdates += 1
      row = { ...row, ...data }
      return { ...row }
    },
  }

  return {
    r2,
    db,
    objects,
    stats: () => ({ putCalls, dbCreates, dbUpdates, row }),
  }
}

test("dry-run writes nothing to R2 or DB", async () => {
  const m = createMocks()
  const res = await publishSolvedPaper({ document: makeSampleDoc(), r2: m.r2, db: m.db })
  assert.equal(res.dryRun, true)
  assert.equal(res.dbUpdated, false)
  assert.equal(m.stats().putCalls, 0)
  assert.equal(m.stats().dbCreates, 0)
  assert.equal(m.stats().dbUpdates, 0)
  assert.equal(res.summary.action, "CREATE_DRAFT")
  assert.deepEqual(res.summary.effectiveLanguages, ["en"])
})

test("confirmation refused aborts with zero R2 and DB writes", async () => {
  const m = createMocks()
  const res = await publishSolvedPaper({
    document: makeSampleDoc(),
    r2: m.r2,
    db: m.db,
    apply: true,
    confirm: async (summary) => {
      assert.equal(summary.bucket, "mock-r2-bucket")
      assert.equal(summary.dbHost, "mock-db.internal:5432")
      return false
    },
  })
  assert.equal(res.aborted, true)
  assert.equal(res.confirmed, false)
  assert.equal(m.stats().putCalls, 0)
  assert.equal(m.stats().dbCreates, 0)
})

test("new papers are always created as DRAFT with versioned key", async () => {
  const m = createMocks()
  const res = await publishSolvedPaper({
    document: makeSampleDoc(),
    r2: m.r2,
    db: m.db,
    apply: true,
    publish: true, // even if caller asks to publish, a brand-new row starts as DRAFT
    confirm: async () => true,
  })
  assert.equal(res.summary.action, "CREATE_DRAFT")
  assert.equal(res.dbUpdated, true)
  assert.equal(res.record?.status, "DRAFT")
  assert.equal(res.record?.r2Key, "pyq-solved/sample-test-paper/v1/en.json.gz")
  assert.equal(res.record?.r2KeyHi, null)
  assert.deepEqual(res.record?.languages, ["en"])
})

test("existing version with different content is NEVER overwritten", async () => {
  const m = createMocks()
  const key = "pyq-solved/sample-test-paper/v1/en.json.gz"
  const oldBuf = Buffer.from("different-old-payload")
  m.objects.set(key, { body: oldBuf, metadata: { sha256: sha256Hex(oldBuf) } })

  await assert.rejects(
    () =>
      publishSolvedPaper({
        document: makeSampleDoc({ version: 1 }),
        r2: m.r2,
        db: m.db,
        apply: true,
        confirm: async () => true,
      }),
    /Refusing to overwrite existing versioned key/
  )
  assert.equal(m.stats().putCalls, 0)
  assert.equal(m.stats().dbCreates, 0)
  assert.equal(m.objects.get(key)?.body.toString(), "different-old-payload")
})

test("R2 failure does not update DB", async () => {
  const m = createMocks({ failPutAt: 1 })
  await assert.rejects(
    () =>
      publishSolvedPaper({
        document: makeSampleDoc(),
        r2: m.r2,
        db: m.db,
        apply: true,
        confirm: async () => true,
      }),
    /Simulated R2 network failure/
  )
  assert.equal(m.stats().dbCreates, 0)
  assert.equal(m.stats().dbUpdates, 0)
})

test("DB failure after R2 upload allows safe idempotent retry without overwriting", async () => {
  const m = createMocks({ failDbOnce: true })

  // Attempt 1: R2 upload succeeds, DB create fails.
  await assert.rejects(
    () =>
      publishSolvedPaper({
        document: makeSampleDoc(),
        r2: m.r2,
        db: m.db,
        apply: true,
        confirm: async () => true,
      }),
    /Simulated DB connection drop/
  )
  assert.equal(m.stats().putCalls, 1)
  assert.equal(m.stats().dbCreates, 0)

  // Attempt 2: Retry sees verified matching sha256 in R2, skips put, succeeds DB create.
  const res = await publishSolvedPaper({
    document: makeSampleDoc(),
    r2: m.r2,
    db: m.db,
    apply: true,
    confirm: async () => true,
  })
  assert.equal(m.stats().putCalls, 1) // no second put!
  assert.equal(m.stats().dbCreates, 1)
  assert.deepEqual(res.uploadedKeys, [])
  assert.deepEqual(res.reusedVerifiedKeys, ["pyq-solved/sample-test-paper/v1/en.json.gz"])
  assert.equal(res.record?.status, "DRAFT")
})

test("updating a PUBLISHED paper stages v2 in R2 without switching live DB version", async () => {
  const existing: SolvedPaperDbRecord = {
    id: "live-1",
    slug: "sample-test-paper",
    exam: "bpsc",
    stage: "PRELIMS",
    year: 2026,
    title: "Sample Test Paper",
    shortTitle: "Sample 2026",
    description: null,
    languages: ["en"],
    questionCount: 2,
    sourceType: "OFFICIAL",
    answerKeyStatus: "FINAL",
    r2Key: "pyq-solved/sample-test-paper/v1/en.json.gz",
    r2KeyHi: null,
    contentVersion: 1,
    status: "PUBLISHED",
  }
  const m = createMocks({ existingRow: existing })

  const staged = await publishSolvedPaper({
    document: makeSampleDoc({ version: 2 }),
    r2: m.r2,
    db: m.db,
    apply: true,
    publish: false,
    confirm: async () => true,
  })
  assert.equal(staged.summary.action, "STAGE_NEW_VERSION")
  assert.equal(staged.dbUpdated, false)
  assert.equal(m.stats().row?.status, "PUBLISHED")
  assert.equal(m.stats().row?.contentVersion, 1)
  assert.equal(m.stats().row?.r2Key, "pyq-solved/sample-test-paper/v1/en.json.gz")
  assert.equal(m.objects.has("pyq-solved/sample-test-paper/v2/en.json.gz"), true)

  // Explicit publish=true switches live pointer cleanly.
  const promoted = await publishSolvedPaper({
    document: makeSampleDoc({ version: 2 }),
    r2: m.r2,
    db: m.db,
    apply: true,
    publish: true,
    confirm: async () => true,
  })
  assert.equal(promoted.summary.action, "PUBLISH_VERSION")
  assert.equal(promoted.dbUpdated, true)
  assert.equal(m.stats().row?.status, "PUBLISHED")
  assert.equal(m.stats().row?.contentVersion, 2)
  assert.equal(m.stats().row?.r2Key, "pyq-solved/sample-test-paper/v2/en.json.gz")
})

test("Hindi rule: partial Hindi publishes English only with warning; complete Hindi publishes both", async () => {
  const mPartial = createMocks()
  const partialRes = await publishSolvedPaper({
    document: makeSampleDoc({ partialHi: true }),
    r2: mPartial.r2,
    db: mPartial.db,
    apply: true,
    confirm: async () => true,
  })
  assert.deepEqual(partialRes.summary.effectiveLanguages, ["en"])
  assert.equal(partialRes.record?.r2KeyHi, null)
  assert.deepEqual(partialRes.record?.languages, ["en"])
  assert.equal(mPartial.objects.has("pyq-solved/sample-test-paper/v1/hi.json.gz"), false)
  assert.ok(partialRes.summary.warnings.some((w) => w.includes("Partial Hindi") && w.includes("Q2")))

  const mFull = createMocks()
  const fullRes = await publishSolvedPaper({
    document: makeSampleDoc({ completeHi: true }),
    r2: mFull.r2,
    db: mFull.db,
    apply: true,
    confirm: async () => true,
  })
  assert.deepEqual(fullRes.summary.effectiveLanguages, ["en", "hi"])
  assert.equal(fullRes.record?.r2KeyHi, "pyq-solved/sample-test-paper/v1/hi.json.gz")
  assert.deepEqual(fullRes.record?.languages, ["en", "hi"])
  assert.equal(mFull.objects.has("pyq-solved/sample-test-paper/v1/hi.json.gz"), true)
})

test("extractDbHost strips credentials safely", () => {
  assert.equal(extractDbHost("postgresql://secretuser:secretpass@ep-cool-host.neon.tech:5432/neondb"), "ep-cool-host.neon.tech:5432")
  assert.equal(extractDbHost(undefined), "NOT_CONFIGURED")
})
