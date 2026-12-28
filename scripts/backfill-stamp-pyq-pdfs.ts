/**
 * Backfill script to watermark + add rotating promo footers to existing PYQ PDFs
 * stored under `pyq-private/` in private R2/S3 storage.
 *
 * SAFETY: Dry-run by default! NEVER writes to R2/S3 unless `--apply` is explicitly passed.
 * Originals are ALWAYS preserved untouched; stamped copies are saved as `*.stamped.pdf`.
 *
 * Usage:
 *   npx tsx scripts/backfill-stamp-pyq-pdfs.ts            # dry-run list only
 *   npx tsx scripts/backfill-stamp-pyq-pdfs.ts --apply    # stamp & upload missing copies
 */
import path from "path"
import {
  getPrivateObjectBuffer,
  isPrivateStorageConfigured,
  listPrivateObjectKeys,
  privateObjectExists,
  putPrivateObjectBuffer,
} from "@/lib/s3"
import { deriveStampedPyqKey, isStampedPyqKey } from "@/lib/pyqs/pyq-storage-key"
import { stampPdfWithWatermarkAndFooter } from "@/lib/pdf/stamp-pdf"

async function main() {
  const apply = process.argv.includes("--apply")

  if (!isPrivateStorageConfigured()) {
    console.log(
      "DRY-RUN ABORTED: Private R2/S3 storage env vars (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET_NAME) are not set."
    )
    console.log("No storage reads or writes were performed.")
    return
  }

  const allKeys = await listPrivateObjectKeys("pyq-private/")
  const pdfKeys = allKeys.filter((k) => /\.pdf$/i.test(k) && !isStampedPyqKey(k) && !k.includes("/solved/"))

  console.log(`Found ${pdfKeys.length} original PYQ PDF(s) in pyq-private/ (mode: ${apply ? "APPLY" : "DRY-RUN"}):`)

  const plan: { originalKey: string; stampedKey: string; status: "PENDING" | "ALREADY_EXISTS" }[] = []
  for (const key of pdfKeys) {
    const stampedKey = deriveStampedPyqKey(key)
    const exists = allKeys.includes(stampedKey) || (await privateObjectExists(stampedKey))
    plan.push({ originalKey: key, stampedKey, status: exists ? "ALREADY_EXISTS" : "PENDING" })
  }

  for (const item of plan) {
    console.log(`  [${item.status}] ${item.originalKey} -> ${item.stampedKey}`)
  }

  const pending = plan.filter((p) => p.status === "PENDING")
  if (!apply) {
    console.log(`\nDry-run complete. ${pending.length} file(s) would be stamped. Re-run with --apply after approval.`)
    return
  }

  for (const item of pending) {
    const rawBuf = await getPrivateObjectBuffer(item.originalKey)
    const title = path.basename(item.originalKey).replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim()
    const stamped = await stampPdfWithWatermarkAndFooter(rawBuf, {
      title: title || "AspirantBook PYQ",
    })
    if (stamped.skippedFooter) {
      console.log(`  [SKIPPED_EXISTING_FOOTER] ${item.originalKey}`)
      continue
    }
    await putPrivateObjectBuffer(item.stampedKey, Buffer.from(stamped.bytes), "application/pdf")
    console.log(
      `  [UPLOADED] ${item.stampedKey} (${stamped.pageCount} pages, ${stamped.bytes.byteLength}B; original untouched)`
    )
  }
}

main().catch((err) => {
  console.error("backfill-stamp-pyq-pdfs failed:", err)
  process.exit(1)
})
