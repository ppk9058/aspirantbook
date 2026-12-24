import { NextRequest, NextResponse } from "next/server"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { storeUpload, uploadErrorResponse } from "@/lib/security/upload-policy"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_FOLDERS = new Set(["test-series-banners", "test-series-thumbnails"])

/**
 * Server-side upload for Test Series studio images (hero banner, catalog
 * thumbnail). Stores directly into public object storage via the shared upload
 * policy; the browser never receives bucket credentials or a presigned URL.
 */
export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUserContext()
        if (!user.isAuthenticated) {
            return NextResponse.json(
                { error: "Unauthorized: Please log in to upload images" },
                { status: 401 }
            )
        }
        if (user.role !== "ADMIN" && user.role !== "TEACHER") {
            return NextResponse.json(
                { error: "Access Denied: Only Teachers and Admins can upload test series images" },
                { status: 403 }
            )
        }

        let formData: FormData
        try {
            formData = await request.formData()
        } catch {
            return NextResponse.json(
                { error: "Invalid form data or no file provided" },
                { status: 400 }
            )
        }

        const file = formData.get("file") as File | null
        const folder = String(formData.get("folder") || "").trim()

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 })
        }
        if (!ALLOWED_FOLDERS.has(folder)) {
            return NextResponse.json({ error: "Invalid upload folder" }, { status: 400 })
        }

        const lower = file.name.toLowerCase()
        const looksLikeImage =
            ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type) ||
            /\.(jpg|jpeg|png|webp|gif)$/.test(lower)
        if (!looksLikeImage) {
            return NextResponse.json(
                { error: "Invalid image file format. Supported: JPG, PNG, WEBP, GIF." },
                { status: 400 }
            )
        }
        if (file.size > MAX_IMAGE_BYTES) {
            return NextResponse.json({ error: "Image must be less than 5MB" }, { status: 413 })
        }

        const buffer = Buffer.from(await file.arrayBuffer())
        const stored = await storeUpload({
            file,
            buffer,
            category: "image",
            folder,
            maxBytes: MAX_IMAGE_BYTES,
            storageClass: "public",
        })

        return NextResponse.json({
            success: true,
            url: stored.url,
            fileName: stored.fileName,
            fileSizeKb: stored.sizeKb,
        })
    } catch (error: any) {
        console.error("POST /api/exam/series/upload error:", error)
        const mapped = uploadErrorResponse(error)
        return NextResponse.json({ error: mapped.error }, { status: mapped.status })
    }
}
