import { NextRequest, NextResponse } from "next/server"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { storeUpload, uploadErrorResponse } from "@/lib/security/upload-policy"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const MAX_SIZE = 50 * 1024 * 1024

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserContext()
    if (!user.isAuthenticated || (user.role !== "ADMIN" && user.role !== "TEACHER")) {
      return NextResponse.json({ error: "Access Denied: Only Teachers and Admins can upload PYQ documents" }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json({ error: "Invalid file format. Only PDF files are permitted for PYQ papers." }, { status: 400 })
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "File size exceeds maximum allowed limit (50 MB)." }, { status: 413 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())

    // Preserve the original unmodified PDF in private storage
    const storedOriginal = await storeUpload({
      file,
      buffer,
      category: "pdf",
      folder: "pyq-private",
      maxBytes: MAX_SIZE,
      visibility: "private",
    })

    // Produce a stamped copy (diagonal watermark + rotating clickable footer).
    // If stamping fails, fail open to the original URL and report stamped: false.
    let stampedUrl: string | null = null
    let stampSkippedFooter = false
    try {
      const { stampPdfWithWatermarkAndFooter } = await import("@/lib/pdf/stamp-pdf")
      const cleanTitle = file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim()
      const stampedResult = await stampPdfWithWatermarkAndFooter(buffer, {
        title: cleanTitle || "AspirantBook PYQ",
      })
      stampSkippedFooter = stampedResult.skippedFooter
      if (!stampedResult.skippedFooter) {
        const stampedBlob = new Blob([Buffer.from(stampedResult.bytes)], { type: "application/pdf" })
        const stampedFile = new File(
          [stampedBlob],
          file.name.replace(/\.pdf$/i, ".stamped.pdf"),
          { type: "application/pdf" }
        )
        const storedStamped = await storeUpload({
          file: stampedFile,
          buffer: Buffer.from(stampedResult.bytes),
          category: "pdf",
          folder: "pyq-private",
          maxBytes: MAX_SIZE,
          visibility: "private",
        })
        stampedUrl = storedStamped.url
      }
    } catch (stampErr) {
      console.error("Failed to stamp uploaded PYQ PDF; keeping original:", stampErr)
    }

    return NextResponse.json({
      success: true,
      url: stampedUrl || storedOriginal.url,
      originalUrl: storedOriginal.url,
      stamped: Boolean(stampedUrl),
      skippedFooter: stampSkippedFooter,
      fileName: storedOriginal.fileName,
      fileSizeKb: storedOriginal.sizeKb,
    })
  } catch (error: any) {
    console.error("POST /api/admin/pyqs/upload error:", error)
    const mapped = uploadErrorResponse(error)
    return NextResponse.json({ error: mapped.error }, { status: mapped.status })
  }
}
