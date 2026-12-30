import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { getSolvedAdminStatus } from "@/lib/pyqs/solved-admin-service"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden — Admin access required" }, { status: 403 })
  }

  try {
    const status = await getSolvedAdminStatus()
    return NextResponse.json(status)
  } catch (err) {
    console.error("[admin/solved-papers] GET failed:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load solved paper status" },
      { status: 500 }
    )
  }
}
