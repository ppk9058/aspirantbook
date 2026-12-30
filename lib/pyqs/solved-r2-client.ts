import { revalidatePath } from "next/cache"
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3"
import { prisma } from "@/lib/prisma"
import { getBucketName, getS3Client, isPrivateStorageConfigured } from "@/lib/s3"
import { clearSolvedPaperCache, clearUnifiedSolvedPaperCache } from "./solved-paper-loader"
import {
  extractDbHost,
  type SolvedPaperDbClient,
  type SolvedPaperDbRecord,
  type SolvedR2Client,
} from "./solved-publish"

export function createSolvedR2ClientFromAppS3(): SolvedR2Client {
  if (!isPrivateStorageConfigured()) {
    throw new Error("Private R2/S3 storage is not configured (missing AWS_S3_BUCKET_NAME or credentials).")
  }
  const bucket = getBucketName()
  const s3 = getS3Client()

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

export function createSolvedDbClientFromPrisma(): SolvedPaperDbClient {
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

/**
 * Invalidate in-memory solved-paper caches and Next.js route caches so a newly
 * published or updated SolvedPaper appears on /pyqs, /pyqs/<exam>, /pyqs/<slug>,
 * /bpsc, and /sitemap.xml immediately without a redeploy.
 */
export function revalidateSolvedPaperRoutes(slug: string, exam = "bpsc"): string[] {
  clearSolvedPaperCache(slug)
  clearUnifiedSolvedPaperCache()
  const normExam = exam.trim().toLowerCase()
  const paths = [
    "/pyqs",
    `/pyqs/${normExam}`,
    `/pyqs/${slug}`,
    `/pyqs/${slug}/hi`,
    "/sitemap.xml",
  ]
  if (normExam === "bpsc") {
    paths.push("/bpsc")
  }
  for (const p of paths) {
    try {
      revalidatePath(p)
    } catch {
      // Ignore outside Next.js request context (e.g. unit tests).
    }
  }
  return paths
}
