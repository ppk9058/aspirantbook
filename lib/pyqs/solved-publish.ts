import { createHash } from "node:crypto"
import { gzipSync } from "node:zlib"
import {
  buildVersionedSolvedPaperKey,
  extractSingleLanguagePaper,
  validateSolvedPaperDocument,
  type SolvedPaperDocument,
  type SupportedLang,
} from "./solved-schema"

export interface SolvedR2ObjectMeta {
  exists: boolean
  sha256?: string
  contentLength?: number
}

export interface SolvedR2Client {
  bucket: string
  headObject(key: string): Promise<SolvedR2ObjectMeta>
  putObjectIfNotExists(
    key: string,
    body: Buffer,
    contentType: string,
    metadata: Record<string, string>
  ): Promise<void>
  getObject?(key: string): Promise<Buffer>
}

export interface SolvedPaperDbRecord {
  id?: string
  slug: string
  exam: string
  stage: string
  year: number
  title: string
  shortTitle: string
  description: string | null
  languages: string[]
  questionCount: number
  sourceType: "OFFICIAL" | "MEMORY_BASED"
  answerKeyStatus: "FINAL" | "PROVISIONAL" | "UNOFFICIAL" | "PENDING"
  r2Key: string
  r2KeyHi: string | null
  contentVersion: number
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED"
}

export interface SolvedPaperDbClient {
  dbHost: string
  findBySlug(slug: string): Promise<SolvedPaperDbRecord | null>
  create(data: Omit<SolvedPaperDbRecord, "id">): Promise<SolvedPaperDbRecord>
  update(slug: string, data: Partial<Omit<SolvedPaperDbRecord, "id" | "slug">>): Promise<SolvedPaperDbRecord>
}

export type PublishAction =
  | "CREATE_DRAFT"
  | "UPDATE_DRAFT"
  | "STAGE_NEW_VERSION"
  | "PUBLISH_VERSION"

export interface PublishPlanSummary {
  slug: string
  version: number
  bucket: string
  dbHost: string
  action: PublishAction
  effectiveLanguages: SupportedLang[]
  keys: { lang: SupportedLang; key: string; rawBytes: number; gzipBytes: number; sha256: string }[]
  existingStatus: SolvedPaperDbRecord["status"] | null
  existingVersion: number | null
  existingR2Key: string | null
  warnings: string[]
  missingHindiQuestions: number[]
}

export interface PublishOptions {
  document: unknown
  r2: SolvedR2Client
  db: SolvedPaperDbClient
  /** Defaults to false (dry-run). Nothing is written unless true. */
  apply?: boolean
  /** Defaults to false. When updating a PUBLISHED paper, keeps live version unchanged unless true. */
  publish?: boolean
  /** Called right before any write when apply=true. Return true to proceed. */
  confirm?: (summary: PublishPlanSummary) => Promise<boolean>
}

export interface PublishResult {
  dryRun: boolean
  confirmed: boolean
  aborted: boolean
  summary: PublishPlanSummary
  uploadedKeys: string[]
  reusedVerifiedKeys: string[]
  dbUpdated: boolean
  record: SolvedPaperDbRecord | null
}

/** Extract hostname only from a Postgres URL without ever leaking credentials. */
export function extractDbHost(databaseUrl?: string | null): string {
  if (!databaseUrl) return "NOT_CONFIGURED"
  try {
    const parsed = new URL(databaseUrl)
    return parsed.port ? `${parsed.hostname}:${parsed.port}` : parsed.hostname
  } catch {
    return "INVALID_URL"
  }
}

export function sha256Hex(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex")
}

export function formatPublishPlan(summary: PublishPlanSummary): string {
  const lines = [
    "=== SOLVED PAPER PUBLISH PLAN ===",
    `Slug:          ${summary.slug}`,
    `Version:       v${summary.version}`,
    `Action:        ${summary.action}`,
    `Target Bucket: ${summary.bucket}`,
    `Target DBHost: ${summary.dbHost}`,
    `Languages:     [${summary.effectiveLanguages.join(", ")}]${summary.effectiveLanguages.includes("hi") ? "" : " (English only; no Hindi R2 object, no r2KeyHi)"}`,
    `Existing Row:  ${summary.existingStatus ? `${summary.existingStatus} (v${summary.existingVersion}, ${summary.existingR2Key})` : "NONE"}`,
    "Keys:",
    ...summary.keys.map(
      (k) =>
        `  - [${k.lang.toUpperCase()}] ${k.key} (raw=${(k.rawBytes / 1024).toFixed(1)} KB -> gz=${(k.gzipBytes / 1024).toFixed(1)} KB, sha256=${k.sha256.slice(0, 12)}...)`
    ),
  ]
  if (summary.warnings.length > 0) {
    lines.push("Warnings:")
    for (const w of summary.warnings) lines.push(`  - ${w}`)
  }
  return lines.join("\n")
}

function determineAction(
  existing: SolvedPaperDbRecord | null,
  publishNow: boolean
): PublishAction {
  if (!existing) {
    // New papers are ALWAYS created as DRAFT first.
    return "CREATE_DRAFT"
  }
  if (existing.status === "PUBLISHED") {
    return publishNow ? "PUBLISH_VERSION" : "STAGE_NEW_VERSION"
  }
  return publishNow ? "PUBLISH_VERSION" : "UPDATE_DRAFT"
}

export async function publishSolvedPaper(options: PublishOptions): Promise<PublishResult> {
  const apply = options.apply === true
  const publishNow = options.publish === true

  const validation = validateSolvedPaperDocument(options.document)
  if (!validation.valid) {
    throw new Error(
      `Validation failed (${validation.errors.length} error(s)):\n- ${validation.errors.join("\n- ")}`
    )
  }

  const doc = options.document as SolvedPaperDocument
  const slug = doc.meta.slug
  const version = doc.meta.contentVersion

  // Strict Hindi rule: publish "hi" ONLY when every question has complete Hindi.
  const effectiveLanguages: SupportedLang[] = validation.stats.hasCompleteHindi ? ["en", "hi"] : ["en"]

  const artifacts = effectiveLanguages.map((lang) => {
    const projected = extractSingleLanguagePaper(doc, lang)
    const rawBuf = Buffer.from(JSON.stringify(projected), "utf-8")
    const gzBuf = gzipSync(rawBuf, { level: 9 })
    const key = buildVersionedSolvedPaperKey(slug, version, lang)
    const hash = sha256Hex(gzBuf)
    return {
      lang,
      key,
      rawBytes: rawBuf.byteLength,
      gzipBytes: gzBuf.byteLength,
      sha256: hash,
      gzBuf,
    }
  })

  const existing = await options.db.findBySlug(slug)
  const action = determineAction(existing, publishNow)

  const summary: PublishPlanSummary = {
    slug,
    version,
    bucket: options.r2.bucket,
    dbHost: options.db.dbHost,
    action,
    effectiveLanguages,
    keys: artifacts.map(({ lang, key, rawBytes, gzipBytes, sha256 }) => ({
      lang,
      key,
      rawBytes,
      gzipBytes,
      sha256,
    })),
    existingStatus: existing?.status ?? null,
    existingVersion: existing?.contentVersion ?? null,
    existingR2Key: existing?.r2Key ?? null,
    warnings: validation.warnings,
    missingHindiQuestions: validation.missingHindiQuestions,
  }

  if (!apply) {
    return {
      dryRun: true,
      confirmed: false,
      aborted: false,
      summary,
      uploadedKeys: [],
      reusedVerifiedKeys: [],
      dbUpdated: false,
      record: existing,
    }
  }

  // Before ANY write, require explicit confirmation.
  if (!options.confirm) {
    throw new Error("Refusing to write without an explicit confirmation handler.")
  }
  const confirmed = await options.confirm(summary)
  if (!confirmed) {
    return {
      dryRun: false,
      confirmed: false,
      aborted: true,
      summary,
      uploadedKeys: [],
      reusedVerifiedKeys: [],
      dbUpdated: false,
      record: existing,
    }
  }

  // Step 1: Upload and verify ALL R2 objects first (never overwrite; idempotent on exact sha256 match).
  const uploadedKeys: string[] = []
  const reusedVerifiedKeys: string[] = []

  for (const art of artifacts) {
    const head = await options.r2.headObject(art.key)
    if (head.exists) {
      let existingHash = head.sha256
      if (!existingHash && options.r2.getObject) {
        existingHash = sha256Hex(await options.r2.getObject(art.key))
      }
      if (existingHash && existingHash === art.sha256) {
        // Exact same content already present & verified (safe retry after DB failure).
        reusedVerifiedKeys.push(art.key)
        continue
      }
      throw new Error(
        `Refusing to overwrite existing versioned key "${art.key}". ` +
          `Content differs or could not be verified (expected sha256=${art.sha256.slice(0, 12)}, got=${existingHash ? existingHash.slice(0, 12) : "unknown"}). ` +
          `Bump meta.contentVersion to upload a new version.`
      )
    }

    await options.r2.putObjectIfNotExists(art.key, art.gzBuf, "application/gzip", {
      sha256: art.sha256,
      slug,
      version: String(version),
      lang: art.lang,
    })

    // Verify object is present with expected digest after upload.
    const verified = await options.r2.headObject(art.key)
    if (!verified.exists) {
      throw new Error(`R2 upload verification failed: "${art.key}" not found after put.`)
    }
    if (verified.sha256 && verified.sha256 !== art.sha256) {
      throw new Error(
        `R2 upload verification failed for "${art.key}": digest mismatch (${verified.sha256} != ${art.sha256}).`
      )
    }
    uploadedKeys.push(art.key)
  }

  // Step 2: Only after ALL R2 objects succeeded and verified, update DB metadata.
  const enKey = artifacts.find((a) => a.lang === "en")!.key
  const hiKey = artifacts.find((a) => a.lang === "hi")?.key ?? null

  if (action === "CREATE_DRAFT") {
    const created = await options.db.create({
      slug,
      exam: doc.meta.exam,
      stage: doc.meta.stage,
      year: doc.meta.year,
      title: doc.meta.title.en,
      shortTitle: doc.meta.shortTitle.en,
      description: doc.meta.subtitle?.en ?? null,
      languages: effectiveLanguages,
      questionCount: doc.questions.length,
      sourceType: doc.meta.sourceType,
      answerKeyStatus: doc.meta.answerKeyStatus,
      r2Key: enKey,
      r2KeyHi: hiKey,
      contentVersion: version,
      status: "DRAFT",
    })
    return {
      dryRun: false,
      confirmed: true,
      aborted: false,
      summary,
      uploadedKeys,
      reusedVerifiedKeys,
      dbUpdated: true,
      record: created,
    }
  }

  if (action === "STAGE_NEW_VERSION") {
    // Updating a PUBLISHED paper without explicit publish=true MUST NOT take it offline
    // or switch its live r2Key/contentVersion/languages.
    return {
      dryRun: false,
      confirmed: true,
      aborted: false,
      summary,
      uploadedKeys,
      reusedVerifiedKeys,
      dbUpdated: false,
      record: existing,
    }
  }

  const nextStatus: SolvedPaperDbRecord["status"] =
    action === "PUBLISH_VERSION" ? "PUBLISHED" : existing!.status

  const updated = await options.db.update(slug, {
    exam: doc.meta.exam,
    stage: doc.meta.stage,
    year: doc.meta.year,
    title: doc.meta.title.en,
    shortTitle: doc.meta.shortTitle.en,
    description: doc.meta.subtitle?.en ?? null,
    languages: effectiveLanguages,
    questionCount: doc.questions.length,
    sourceType: doc.meta.sourceType,
    answerKeyStatus: doc.meta.answerKeyStatus,
    r2Key: enKey,
    r2KeyHi: hiKey,
    contentVersion: version,
    status: nextStatus,
  })

  return {
    dryRun: false,
    confirmed: true,
    aborted: false,
    summary,
    uploadedKeys,
    reusedVerifiedKeys,
    dbUpdated: true,
    record: updated,
  }
}
