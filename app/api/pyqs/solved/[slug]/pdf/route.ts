import { NextRequest, NextResponse } from "next/server"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { SOLVED_PAPERS_REGISTRY } from "@/lib/pyqs/solved-papers"
import {
  getPrivateFileSignedUrl,
  isPrivateStorageConfigured,
  privateObjectExists,
} from "@/lib/s3"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

function buildSolvedPdfKey(slug: string, lang: string, setCode?: string | null): string {
  const safeLang = lang === "hi" ? "hi" : "en"
  const safeSet = setCode ? setCode.toLowerCase().replace(/[^a-z0-9_-]/g, "") : ""
  const setPart = safeSet ? `.set-${safeSet}` : ""
  return `pyq-private/solved/${slug}${setPart}.${safeLang}.stamped.pdf`
}

/**
 * GET /api/pyqs/solved/[slug]/pdf?lang=en|hi&set=<optional>
 *
 * Strictly checks login and returns a short-lived signed URL to the pre-rendered,
 * watermarked & footer-stamped PDF stored in private R2/S3 storage.
 * No headless Chromium or local disk writes run at request time (compatible with
 * Render's stateless Docker runner image).
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getCurrentUserContext()
    if (!user.isAuthenticated || !user.userId) {
      return NextResponse.json(
        {
          error: "Authentication required to download",
          code: "LOGIN_REQUIRED",
          message: "Please sign in to download this solution PDF.",
          loginUrl: "/login",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "private, no-store",
            Vary: "Cookie",
          },
        }
      )
    }

    const { slug } = await params
    const entry = SOLVED_PAPERS_REGISTRY.find((s) => s.slug === slug)
    if (!entry) {
      return NextResponse.json({ error: "Solved paper not found" }, { status: 404 })
    }

    if (!isPrivateStorageConfigured()) {
      return NextResponse.json(
        {
          error: "Solved PDF storage is not configured.",
          code: "STORAGE_NOT_CONFIGURED",
        },
        {
          status: 503,
          headers: { "Cache-Control": "private, no-store" },
        }
      )
    }

    const lang = request.nextUrl.searchParams.get("lang") === "hi" ? "hi" : "en"
    const setCode = request.nextUrl.searchParams.get("set")
    const defaultSet = entry.slug.includes("69th")
      ? "a"
      : entry.slug.includes("71st")
        ? "h"
        : null
    const candidateKeys = Array.from(
      new Set([
        buildSolvedPdfKey(entry.slug, lang, setCode),
        ...(defaultSet ? [buildSolvedPdfKey(entry.slug, lang, defaultSet)] : []),
        ...(defaultSet ? [buildSolvedPdfKey(entry.slug, "en", defaultSet)] : []),
        // Fallback to default English/base key if a specific set/lang variant isn't uploaded yet
        buildSolvedPdfKey(entry.slug, "en", null),
        `pyq-private/solved/${entry.slug}.stamped.pdf`,
      ])
    )

    let foundKey: string | null = null
    for (const key of candidateKeys) {
      if (await privateObjectExists(key)) {
        foundKey = key
        break
      }
    }

    if (!foundKey) {
      return NextResponse.json(
        {
          error: "Pre-rendered solution PDF is not yet available in storage.",
          code: "PDF_NOT_READY",
        },
        {
          status: 404,
          headers: { "Cache-Control": "private, no-store" },
        }
      )
    }

    const safeFileName = `${entry.slug}${setCode ? `-${setCode.replace(/[^a-zA-Z0-9_-]/g, "")}` : ""}-${lang}.pdf`
    const signedUrl = await getPrivateFileSignedUrl(foundKey, 60, {
      contentDisposition: `attachment; filename="${safeFileName}"`,
    })

    return new NextResponse(null, {
      status: 302,
      headers: {
        Location: signedUrl,
        "Cache-Control": "private, no-store, no-cache, must-revalidate",
      },
    })
  } catch (error: any) {
    console.error("GET /api/pyqs/solved/[slug]/pdf error:", error)
    return NextResponse.json(
      { error: "Could not prepare solution PDF download." },
      { status: 500 }
    )
  }
}
