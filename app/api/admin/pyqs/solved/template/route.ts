import fs from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { getCurrentUserContext } from "@/lib/auth/rbac"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const TEMPLATES = {
  md: {
    file: "solved-paper-template.md",
    contentType: "text/markdown; charset=utf-8",
  },
  csv: {
    file: "solved-paper-import-template.csv",
    contentType: "text/csv; charset=utf-8",
  },
} as const

export async function GET(req: Request) {
  const user = await getCurrentUserContext()
  if (!user.isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (user.role !== "ADMIN" && user.role !== "TEACHER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const format = searchParams.get("format") === "csv" ? "csv" : "md"
  const spec = TEMPLATES[format]
  const fullPath = path.join(process.cwd(), "templates", spec.file)

  try {
    const content = await fs.readFile(fullPath, "utf-8")
    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": spec.contentType,
        "Content-Disposition": `attachment; filename="${spec.file}"`,
      },
    })
  } catch (err) {
    console.error("GET /api/admin/pyqs/solved/template error:", err)
    return NextResponse.json({ error: "Template file not found" }, { status: 404 })
  }
}
