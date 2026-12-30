/**
 * Pre-renders every solved PYQ paper variant (language/set) using headless Chromium,
 * stamps each PDF with the diagonal AspirantBook watermark and rotating clickable
 * footer, and optionally uploads to private R2/S3 storage.
 *
 * Usage:
 *   npx tsx scripts/pre-render-solved-pdfs.ts --dry-run
 *   npx tsx scripts/pre-render-solved-pdfs.ts --out ./tmp-solved-pdfs --base-url http://127.0.0.1:3045
 *   npx tsx scripts/pre-render-solved-pdfs.ts --upload --base-url http://127.0.0.1:3045
 *
 * Safety: NEVER uploads to R2/S3 unless `--upload` is explicitly passed.
 */
import fs from "fs/promises"
import fsSync from "fs"
import path from "path"
import { chromium } from "playwright-core"
import { SOLVED_PAPERS_REGISTRY } from "@/lib/pyqs/solved-papers"
import { stampPdfWithWatermarkAndFooter } from "@/lib/pdf/stamp-pdf"
import { isPrivateStorageConfigured, putPrivateObjectBuffer } from "@/lib/s3"

interface VariantSpec {
  slug: string
  shortTitle: string
  href: string
  lang: "en" | "hi"
  setCode: string | null
  originalKey: string
  stampedKey: string
}

function buildVariants(): VariantSpec[] {
  const variants: VariantSpec[] = []
  for (const entry of SOLVED_PAPERS_REGISTRY) {
    const langs: ("en" | "hi")[] = ["en"]
    const setCode = entry.slug.includes("71st")
      ? "h"
      : entry.slug.includes("69th")
        ? "a"
        : entry.slug.includes("68th")
          ? "b"
          : null
    for (const lang of langs) {
      const setPart = setCode ? `.set-${setCode}` : ""
      const baseKey = `pyq-private/solved/${entry.slug}${setPart}.${lang}`
      variants.push({
        slug: entry.slug,
        shortTitle: entry.shortTitle,
        href: entry.href,
        lang,
        setCode,
        originalKey: `${baseKey}.original.pdf`,
        stampedKey: `${baseKey}.stamped.pdf`,
      })
    }
  }
  return variants
}

function parseArgs(argv: string[]) {
  const dryRun = argv.includes("--dry-run")
  const upload = argv.includes("--upload")
  const outIdx = argv.indexOf("--out")
  const outDir = outIdx >= 0 ? argv[outIdx + 1] : null
  const baseIdx = argv.indexOf("--base-url")
  const baseUrl = (baseIdx >= 0 ? argv[baseIdx + 1] : null) || "http://127.0.0.1:3045"
  return { dryRun, upload, outDir, baseUrl: baseUrl.replace(/\/$/, "") }
}

async function main() {
  const { dryRun, upload, outDir, baseUrl } = parseArgs(process.argv.slice(2))
  const variants = buildVariants()

  console.log(`Found ${variants.length} solved paper variant(s):`)
  for (const v of variants) {
    console.log(`  - ${v.slug} (lang=${v.lang}, set=${v.setCode || "default"}) -> ${v.stampedKey}`)
  }

  if (dryRun || (!upload && !outDir)) {
    console.log("\nDry-run only. Pass --out <dir> or --upload to render/store PDFs.")
    return
  }

  if (upload && !isPrivateStorageConfigured()) {
    throw new Error("Private R2/S3 storage is not configured in env. Refusing to upload.")
  }

  const executablePath = fsSync.existsSync("/usr/bin/google-chrome")
    ? "/usr/bin/google-chrome"
    : undefined

  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  })

  try {
    for (const v of variants) {
      const targetUrl = `${baseUrl}${v.href}`
      console.log(`\nRendering ${targetUrl} ...`)
      const page = await browser.newPage()
      await page.goto(targetUrl, { waitUntil: "load", timeout: 90000 })
      await page.evaluate(async () => {
        await document.fonts.ready
      })
      await page.waitForTimeout(1000)
      await page.emulateMedia({ media: "print" })
      const rawPdf = Buffer.from(
        await page.pdf({
          format: "A4",
          printBackground: true,
          margin: { top: "12mm", right: "10mm", bottom: "18mm", left: "10mm" },
        })
      )
      await page.close()

      const stamped = await stampPdfWithWatermarkAndFooter(rawPdf, {
        title: v.shortTitle,
      })

      console.log(
        `  Rendered ${stamped.pageCount} pages (raw=${rawPdf.byteLength}B, stamped=${stamped.bytes.byteLength}B, skippedFooter=${stamped.skippedFooter})`
      )

      if (outDir) {
        const origFile = path.join(outDir, path.basename(v.originalKey))
        const stampedFile = path.join(outDir, path.basename(v.stampedKey))
        await fs.mkdir(outDir, { recursive: true })
        await fs.writeFile(origFile, rawPdf)
        await fs.writeFile(stampedFile, Buffer.from(stamped.bytes))
        console.log(`  Saved locally: ${stampedFile}`)
      }

      if (upload) {
        await putPrivateObjectBuffer(v.originalKey, rawPdf, "application/pdf")
        await putPrivateObjectBuffer(v.stampedKey, Buffer.from(stamped.bytes), "application/pdf")
        console.log(`  Uploaded to private storage: ${v.stampedKey} (original preserved at ${v.originalKey})`)
      }
    }
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error("pre-render-solved-pdfs failed:", err)
  process.exit(1)
})
