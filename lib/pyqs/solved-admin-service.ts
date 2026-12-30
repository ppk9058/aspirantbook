import { gzipSync } from "node:zlib"
import { prisma } from "@/lib/prisma"
import { isPrivateStorageConfigured, putPrivateObjectBuffer } from "@/lib/s3"
import {
  buildVersionedSolvedPaperKey,
  extractSingleLanguagePaper,
  validateSolvedPaperDocument,
  type SolvedPaperDocument,
} from "./solved-schema"
import {
  clearSolvedPaperCache,
  legacyPayloadToSingleLang,
  loadSolvedPaperPayload,
} from "./solved-paper-loader"
import { SOLVED_PAPERS_REGISTRY } from "./solved-papers"

/**
 * Legacy solved papers that must be imported and published to R2 + Neon
 * before any new code-free solved paper can be published.
 */
export const LEGACY_BOOTSTRAP_SLUGS = [
  "67th-bpsc-prelims-solved",
  "68th-bpsc-prelims-solved",
  "69th-bpsc-prelims-solved",
  "70th-bpsc-prelims-solved",
  "71st-bpsc-prelims-solved",
] as const

export interface SolvedPaperAdminRow {
  slug: string
  exam: string
  stage: string
  year: number
  title: string
  shortTitle: string
  questionCount: number
  languages: string[]
  sourceType: string
  answerKeyStatus: string
  status: string
  contentVersion: number
  r2Key: string | null
  updatedAt: string
}

export interface SolvedAdminStatus {
  r2Configured: boolean
  bootstrapComplete: boolean
  legacySlugs: string[]
  missingBootstrapSlugs: string[]
  legacyStatuses: Array<{
    slug: string
    publishedInDb: boolean
    hasR2Key: boolean
    status: string | null
    contentVersion: number | null
  }>
  papers: SolvedPaperAdminRow[]
}

export async function getSolvedAdminStatus(): Promise<SolvedAdminStatus> {
  const rows = await prisma.solvedPaper.findMany({
    orderBy: [{ year: "desc" }, { updatedAt: "desc" }],
  })
  const bySlug = new Map(rows.map((r) => [r.slug, r]))

  const legacyStatuses = LEGACY_BOOTSTRAP_SLUGS.map((slug) => {
    const row = bySlug.get(slug)
    return {
      slug,
      publishedInDb: Boolean(row && row.status === "PUBLISHED"),
      hasR2Key: Boolean(row && row.r2Key),
      status: row?.status ?? null,
      contentVersion: row?.contentVersion ?? null,
    }
  })

  const missingBootstrapSlugs = legacyStatuses
    .filter((s) => !s.publishedInDb || !s.hasR2Key)
    .map((s) => s.slug)

  return {
    r2Configured: isPrivateStorageConfigured(),
    bootstrapComplete: missingBootstrapSlugs.length === 0,
    legacySlugs: [...LEGACY_BOOTSTRAP_SLUGS],
    missingBootstrapSlugs,
    legacyStatuses,
    papers: rows.map((r) => ({
      slug: r.slug,
      exam: r.exam,
      stage: r.stage,
      year: r.year,
      title: r.title,
      shortTitle: r.shortTitle,
      questionCount: r.questionCount,
      languages: r.languages,
      sourceType: r.sourceType,
      answerKeyStatus: r.answerKeyStatus,
      status: r.status,
      contentVersion: r.contentVersion,
      r2Key: r.r2Key,
      updatedAt: r.updatedAt.toISOString(),
    })),
  }
}

export interface BootstrapItemResult {
  slug: string
  r2Key: string
  contentVersion: number
  questionCount: number
  gzipBytes: number
  status: "PUBLISHED"
}

/**
 * One-click idempotent import & publish of all 5 legacy BPSC papers (67th–71st)
 * from local TypeScript data into R2 (gzipped JSON) + Neon SolvedPaper table.
 */
export async function bootstrapLegacyPapersToR2AndDb(): Promise<BootstrapItemResult[]> {
  if (!isPrivateStorageConfigured()) {
    throw new Error(
      "Private R2/S3 storage is not configured (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET_NAME, AWS_ENDPOINT)."
    )
  }

  const results: BootstrapItemResult[] = []
  for (const slug of LEGACY_BOOTSTRAP_SLUGS) {
    const local = await loadSolvedPaperPayload(slug, { preferLocal: true, bypassCache: true })
    if (!local || local.questions.length === 0) {
      throw new Error(`Could not load local data for legacy paper "${slug}"`)
    }
    const existing = await prisma.solvedPaper.findUnique({ where: { slug } })
    const nextVersion = existing ? existing.contentVersion : 1
    const single = legacyPayloadToSingleLang(local)
    single.meta.contentVersion = nextVersion
    single.meta.status = "PUBLISHED"

    const gz = gzipSync(Buffer.from(JSON.stringify(single), "utf-8"), { level: 9 })
    const r2Key = buildVersionedSolvedPaperKey(slug, nextVersion, "en")
    await putPrivateObjectBuffer(r2Key, gz, "application/gzip")

    const reg = SOLVED_PAPERS_REGISTRY.find((e) => e.slug === slug)
    const answerKeyStatus = slug.startsWith("69th") ? "FINAL" : "PROVISIONAL"

    await prisma.solvedPaper.upsert({
      where: { slug },
      create: {
        slug,
        exam: reg?.examSlug || "bpsc",
        stage: (reg?.stage || "PRELIMS").toUpperCase(),
        year: local.meta.year,
        title: local.meta.title,
        shortTitle: local.meta.shortTitle,
        description: reg?.description || local.meta.subtitle || null,
        languages: ["en"],
        questionCount: local.questions.length,
        sourceType: "OFFICIAL",
        answerKeyStatus,
        r2Key,
        contentVersion: nextVersion,
        status: "PUBLISHED",
      },
      update: {
        r2Key,
        contentVersion: nextVersion,
        status: "PUBLISHED",
        questionCount: local.questions.length,
        languages: ["en"],
        title: local.meta.title,
        shortTitle: local.meta.shortTitle,
        description: reg?.description || local.meta.subtitle || null,
      },
    })

    clearSolvedPaperCache(slug)
    results.push({
      slug,
      r2Key,
      contentVersion: nextVersion,
      questionCount: local.questions.length,
      gzipBytes: gz.byteLength,
      status: "PUBLISHED",
    })
  }

  return results
}

export class BootstrapGateError extends Error {
  missingSlugs: string[]
  constructor(missingSlugs: string[]) {
    super(
      `Publishing is blocked until legacy papers (67th–71st) are imported and published. Missing: ${missingSlugs.join(", ")}`
    )
    this.name = "BootstrapGateError"
    this.missingSlugs = missingSlugs
  }
}

export interface PublishFromDocResult {
  slug: string
  exam: string
  r2Key: string
  r2KeyHi: string | null
  contentVersion: number
  questionCount: number
  languages: string[]
  gzipBytes: number
  status: "PUBLISHED" | "DRAFT"
}

/**
 * Validate, upload gzipped JSON to R2, and upsert SolvedPaper row in Neon.
 * Enforces the 67th–71st bootstrap gate before allowing any other paper to publish.
 */
export async function publishSolvedPaperFromDocument(
  rawDoc: SolvedPaperDocument,
  options: { status?: "PUBLISHED" | "DRAFT" } = {}
): Promise<PublishFromDocResult> {
  const status = options.status || "PUBLISHED"
  const adminStatus = await getSolvedAdminStatus()
  if (!adminStatus.bootstrapComplete) {
    throw new BootstrapGateError(adminStatus.missingBootstrapSlugs)
  }

  if (!isPrivateStorageConfigured()) {
    throw new Error(
      "Private R2/S3 storage is not configured (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET_NAME, AWS_ENDPOINT)."
    )
  }

  const validation = validateSolvedPaperDocument(rawDoc)
  if (!validation.valid) {
    throw new Error(`Validation failed: ${validation.errors.slice(0, 5).join("; ")}`)
  }

  const slug = rawDoc.meta.slug.trim().toLowerCase()
  const existing = await prisma.solvedPaper.findUnique({ where: { slug } })
  const nextVersion = existing ? existing.contentVersion + 1 : 1

  const enPaper = extractSingleLanguagePaper(rawDoc, "en")
  enPaper.meta.contentVersion = nextVersion
  enPaper.meta.status = status
  const enGz = gzipSync(Buffer.from(JSON.stringify(enPaper), "utf-8"), { level: 9 })
  const r2Key = buildVersionedSolvedPaperKey(slug, nextVersion, "en")
  await putPrivateObjectBuffer(r2Key, enGz, "application/gzip")

  let r2KeyHi: string | null = null
  const languages = ["en"]
  if (validation.stats.hasCompleteHindi) {
    const hiPaper = extractSingleLanguagePaper(rawDoc, "hi")
    hiPaper.meta.contentVersion = nextVersion
    hiPaper.meta.status = status
    const hiGz = gzipSync(Buffer.from(JSON.stringify(hiPaper), "utf-8"), { level: 9 })
    r2KeyHi = buildVersionedSolvedPaperKey(slug, nextVersion, "hi")
    await putPrivateObjectBuffer(r2KeyHi, hiGz, "application/gzip")
    languages.push("hi")
  }

  const titleStr = rawDoc.meta.title.en
  const shortTitleStr = rawDoc.meta.shortTitle?.en || titleStr
  const descStr = rawDoc.meta.subtitle?.en || null
  const examDate = rawDoc.meta.examDate ? new Date(rawDoc.meta.examDate) : null

  await prisma.solvedPaper.upsert({
    where: { slug },
    create: {
      slug,
      exam: rawDoc.meta.exam.trim().toLowerCase(),
      stage: rawDoc.meta.stage.trim().toUpperCase(),
      year: rawDoc.meta.year,
      examDate: examDate && !Number.isNaN(examDate.getTime()) ? examDate : null,
      shift: rawDoc.meta.shift || null,
      setCode: rawDoc.meta.setCode || null,
      title: titleStr,
      shortTitle: shortTitleStr,
      description: descStr,
      languages,
      questionCount: rawDoc.questions.length,
      sourceType: rawDoc.meta.sourceType || "OFFICIAL",
      answerKeyStatus: rawDoc.meta.answerKeyStatus || "PROVISIONAL",
      r2Key,
      r2KeyHi,
      contentVersion: nextVersion,
      status,
    },
    update: {
      exam: rawDoc.meta.exam.trim().toLowerCase(),
      stage: rawDoc.meta.stage.trim().toUpperCase(),
      year: rawDoc.meta.year,
      examDate: examDate && !Number.isNaN(examDate.getTime()) ? examDate : null,
      shift: rawDoc.meta.shift || null,
      setCode: rawDoc.meta.setCode || null,
      title: titleStr,
      shortTitle: shortTitleStr,
      description: descStr,
      languages,
      questionCount: rawDoc.questions.length,
      sourceType: rawDoc.meta.sourceType || "OFFICIAL",
      answerKeyStatus: rawDoc.meta.answerKeyStatus || "PROVISIONAL",
      r2Key,
      r2KeyHi,
      contentVersion: nextVersion,
      status,
    },
  })

  clearSolvedPaperCache(slug)

  return {
    slug,
    exam: rawDoc.meta.exam.trim().toLowerCase(),
    r2Key,
    r2KeyHi,
    contentVersion: nextVersion,
    questionCount: rawDoc.questions.length,
    languages,
    gzipBytes: enGz.byteLength,
    status,
  }
}
