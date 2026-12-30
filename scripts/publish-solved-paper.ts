/**
 * Single guarded publish script for solved PYQ papers.
 * Replaces the old unversioned upload-solved-papers-r2.ts script.
 *
 * Usage:
 *   npx tsx scripts/publish-solved-paper.ts --input ./paper.json                # dry-run (default)
 *   npx tsx scripts/publish-solved-paper.ts --input ./paper.json --apply        # upload & create DRAFT / stage version
 *   npx tsx scripts/publish-solved-paper.ts --input ./paper.json --apply --publish  # explicitly switch live version / publish
 *
 * Safety invariants:
 *   - DRY-RUN BY DEFAULT (writes nothing unless --apply is passed).
 *   - Versioned keys only: pyq-solved/<slug>/v<version>/<lang>.json.gz.
 *   - Never overwrites existing objects (HeadObject + PutObject IfNoneMatch: "*").
 *   - Before ANY write, prints target bucket, DB host (no credentials), keys, and action;
 *     requires exact typed confirmation from stdin.
 *   - Uploads and verifies ALL R2 objects before writing to Neon Postgres.
 *   - New papers are ALWAYS created as DRAFT.
 *   - Updating a PUBLISHED paper stages the new version in R2 without switching live DB
 *     pointers unless --publish is explicitly passed.
 */
import fs from "node:fs/promises"
import path from "node:path"
import readline from "node:readline/promises"
import { stdin as input, stdout as output } from "node:process"
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { prisma } from "@/lib/prisma"
import {
  extractDbHost,
  formatPublishPlan,
  publishSolvedPaper,
  type SolvedPaperDbClient,
  type SolvedPaperDbRecord,
  type SolvedR2Client,
} from "@/lib/pyqs/solved-publish"

function parseArgs(argv: string[]) {
  const get = (flag: string) => {
    const idx = argv.indexOf(flag)
    return idx >= 0 ? argv[idx + 1] : undefined
  }
  return {
    input: get("--input"),
    apply: argv.includes("--apply"),
    publish: argv.includes("--publish"),
  }
}

function createRealR2Client(): SolvedR2Client {
  const bucket = process.env.AWS_S3_BUCKET_NAME || ""
  if (!bucket) {
    throw new Error("AWS_S3_BUCKET_NAME is not set.")
  }
  const region = process.env.AWS_REGION || "auto"
  const endpoint = process.env.AWS_ENDPOINT || undefined
  const s3 = new S3Client({
    region,
    ...(endpoint ? { endpoint } : {}),
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
    },
  })

  return {
    bucket,
    async headObject(key) {
      try {
        const res = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
        return {
          exists: true,
          sha256: res.Metadata?.sha256,
          contentLength: res.ContentLength,
        }
      } catch (err: any) {
        const status = err?.$metadata?.httpStatusCode
        if (err?.name === "NotFound" || err?.name === "NoSuchKey" || status === 404) {
          return { exists: false }
        }
        throw err
      }
    },
    async putObjectIfNotExists(key, body, contentType, metadata) {
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          IfNoneMatch: "*",
          Metadata: metadata,
        })
      )
    },
    async getObject(key) {
      const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }))
      if (!res.Body) throw new Error(`Empty R2 body for ${key}`)
      const bytes = await res.Body.transformToByteArray()
      return Buffer.from(bytes)
    },
  }
}

function createRealDbClient(): SolvedPaperDbClient {
  return {
    dbHost: extractDbHost(process.env.DATABASE_URL),
    async findBySlug(slug) {
      const row = await prisma.solvedPaper.findUnique({ where: { slug } })
      return row ? (row as unknown as SolvedPaperDbRecord) : null
    },
    async create(data) {
      const row = await prisma.solvedPaper.create({ data })
      return row as unknown as SolvedPaperDbRecord
    },
    async update(slug, data) {
      const row = await prisma.solvedPaper.update({ where: { slug }, data })
      return row as unknown as SolvedPaperDbRecord
    },
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (!args.input) {
    throw new Error("Missing --input <path-to-solved-paper.json>")
  }

  const rawJson = await fs.readFile(args.input, "utf-8")
  const document = JSON.parse(rawJson)

  const db: SolvedPaperDbClient =
    !args.apply && !process.env.DATABASE_URL
      ? {
          dbHost: "NOT_CONFIGURED (dry-run, DB not queried)",
          async findBySlug() {
            return null
          },
          async create() {
            throw new Error("create must never run during dry-run")
          },
          async update() {
            throw new Error("update must never run during dry-run")
          },
        }
      : createRealDbClient()
  const r2: SolvedR2Client = args.apply
    ? createRealR2Client()
    : {
        bucket: process.env.AWS_S3_BUCKET_NAME || "DRY_RUN_BUCKET",
        async headObject() {
          return { exists: false }
        },
        async putObjectIfNotExists() {
          throw new Error("putObjectIfNotExists must never run during dry-run")
        },
      }

  const result = await publishSolvedPaper({
    document,
    r2,
    db,
    apply: args.apply,
    publish: args.publish,
    confirm: async (summary) => {
      console.log(formatPublishPlan(summary))
      const expected = `confirm ${summary.slug} v${summary.version}`
      const rl = readline.createInterface({ input, output })
      try {
        const answer = await rl.question(`\nType "${expected}" to execute this write: `)
        return answer.trim() === expected
      } finally {
        rl.close()
      }
    },
  })

  if (result.dryRun) {
    console.log(formatPublishPlan(result.summary))
    console.log("\nDry-run complete. No R2 objects uploaded and no DB rows modified. Pass --apply to write.")
    return
  }

  if (result.aborted) {
    console.log("\nConfirmation refused. Aborted with ZERO R2 or DB writes.")
    process.exit(1)
  }

  console.log("\n=== PUBLISH RESULT ===")
  console.log(`Uploaded keys:        [${result.uploadedKeys.join(", ")}]`)
  console.log(`Reused verified keys: [${result.reusedVerifiedKeys.join(", ")}]`)
  console.log(`DB updated:           ${result.dbUpdated ? "YES" : "NO (staged only; live published version unchanged)"}`)
  if (result.record) {
    console.log(`DB status:            ${result.record.status} (v${result.record.contentVersion}, languages=[${result.record.languages.join(", ")}])`)
  }
}

if (process.argv[1] && path.basename(process.argv[1]).startsWith("publish-solved-paper")) {
  main()
    .catch((err) => {
      console.error("publish-solved-paper failed:", err)
      process.exit(1)
    })
    .finally(async () => {
      await prisma.$disconnect().catch(() => undefined)
    })
}
