import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getBatchById, updateBatch, deleteBatch } from "@/lib/batches-service";
import { validateItemPricing } from "@/lib/iet/pricing";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "ADMIN" && session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Forbidden: Admin or Teacher access required" }, { status: 403 });
    }

    const { id } = await params;
    const batch = await getBatchById(id);
    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }
    return NextResponse.json(batch);
  } catch (error: any) {
    console.error("GET /api/admin/batches/[id] error:", error);
    return NextResponse.json({ error: "Failed to get batch" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "ADMIN" && session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Forbidden: Admin or Teacher access required" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    if (body.price !== undefined || body.originalPrice !== undefined) {
      const pricingCheck = validateItemPricing(body.price, body.originalPrice, { requirePrice: true });
      if (!pricingCheck.valid) {
        return NextResponse.json({ error: pricingCheck.error || "Invalid pricing" }, { status: 400 });
      }
      body.price = pricingCheck.price;
      body.originalPrice = pricingCheck.originalPrice;
    }
    const updated = await updateBatch(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("PUT /api/admin/batches/[id] error:", error);
    return NextResponse.json({ error: "Failed to update batch" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "ADMIN" && session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Forbidden: Admin or Teacher access required" }, { status: 403 });
    }

    const { id } = await params;
    const success = await deleteBatch(id);
    if (!success) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Batch deleted successfully" });
  } catch (error: any) {
    console.error("DELETE /api/admin/batches/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete batch" }, { status: 500 });
  }
}

