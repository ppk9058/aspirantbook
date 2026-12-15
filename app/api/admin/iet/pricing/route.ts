import { NextResponse } from "next/server"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { getIetPricing, setIetPricing, validateItemPricing } from "@/lib/iet/pricing"

export async function GET() {
  try {
    const user = await getCurrentUserContext()
    if (!user.isAuthenticated || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 })
    }
    const pricing = await getIetPricing()
    return NextResponse.json({ success: true, pricing })
  } catch (error: any) {
    console.error("GET /api/admin/iet/pricing error:", error)
    return NextResponse.json({ error: error.message || "Failed to load IET pricing" }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getCurrentUserContext()
    if (!user.isAuthenticated || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 })
    }
    const body = await req.json()
    const check = validateItemPricing(body?.price, body?.originalPrice)
    if (!check.valid) {
      return NextResponse.json({ error: check.error || "Invalid pricing" }, { status: 400 })
    }
    const updated = await setIetPricing(
      { price: check.price, originalPrice: check.originalPrice },
      user.userId
    )
    return NextResponse.json({ success: true, pricing: updated })
  } catch (error: any) {
    console.error("PUT /api/admin/iet/pricing error:", error)
    return NextResponse.json({ error: error.message || "Failed to update IET pricing" }, { status: 500 })
  }
}
