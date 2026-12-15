import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAllBatches } from "@/lib/batches-service"
import { getIetPricing } from "@/lib/iet/pricing"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const itemType = (searchParams.get("itemType") || "course").toLowerCase()
    const itemId = searchParams.get("itemId") || searchParams.get("id") || ""

    if (itemType === "iet") {
      const ietPricing = await getIetPricing()
      const price = ietPricing.price ?? 0
      const originalPrice = ietPricing.originalPrice ?? price
      const discountPercent =
        originalPrice > price && originalPrice > 0
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : 0
      return NextResponse.json({
        item: {
          id: "iet",
          slug: "iet",
          title: "Intelligent Elimination Technique (IET)",
          description: "Unlimited MCQ elimination & reasoning analysis.",
          thumbnailUrl: null,
          price,
          originalPrice,
          discountPercent,
          isFree: price <= 0,
          itemType: "iet",
          returnUrl: "/iet",
        },
      })
    }

    if (!itemId) {
      return NextResponse.json({ error: "itemId is required" }, { status: 400 })
    }

    if (itemType === "series") {
      const series = await prisma.examSeries.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }] },
        select: {
          id: true,
          slug: true,
          title: true,
          description: true,
          thumbnailUrl: true,
          price: true,
          originalPrice: true,
        },
      })
      if (!series) {
        return NextResponse.json({ error: "Test series not found" }, { status: 404 })
      }
      const price = series.price ?? 0
      const originalPrice = series.originalPrice ?? price
      const discountPercent =
        originalPrice > price && originalPrice > 0
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : 0
      return NextResponse.json({
        item: {
          id: series.id,
          slug: series.slug,
          title: series.title,
          description: series.description || "Complete test series package.",
          thumbnailUrl: series.thumbnailUrl,
          price,
          originalPrice,
          discountPercent,
          isFree: price <= 0,
          itemType: "series",
          returnUrl: `/test-series/${series.slug}`,
        },
      })
    }

    if (itemType === "batch") {
      const batches = await getAllBatches()
      const batch = batches.find((b) => b.id === itemId || b.slug === itemId)
      if (!batch) {
        return NextResponse.json({ error: "Batch not found" }, { status: 404 })
      }
      const price =
        typeof batch.price === "number"
          ? batch.price
          : Number(String(batch.price || "0").replace(/[^\d.]/g, "")) || 0
      const originalPrice =
        typeof batch.originalPrice === "number"
          ? batch.originalPrice
          : Number(String(batch.originalPrice || "0").replace(/[^\d.]/g, "")) || price
      const discountPercent =
        originalPrice > price && originalPrice > 0
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : 0
      return NextResponse.json({
        item: {
          id: batch.id,
          slug: batch.slug,
          title: batch.title,
          description: batch.targetText || "Live batch with classes and tests.",
          thumbnailUrl: batch.image || null,
          price,
          originalPrice,
          discountPercent,
          isFree: price <= 0,
          itemType: "batch",
          returnUrl: `/batches/${batch.slug}`,
        },
      })
    }

    if (itemType === "book") {
      const book = await prisma.book.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }] },
        select: { id: true, slug: true, title: true, price: true, originalPrice: true },
      })
      if (!book) {
        return NextResponse.json({ error: "Book not found" }, { status: 404 })
      }
      const price = book.price ?? 0
      const originalPrice = book.originalPrice ?? price
      const discountPercent =
        originalPrice > price && originalPrice > 0
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : 0
      return NextResponse.json({
        item: {
          id: book.id,
          slug: book.slug,
          title: book.title,
          description: "Digital eBook PDF access.",
          thumbnailUrl: null,
          price,
          originalPrice,
          discountPercent,
          isFree: price <= 0,
          itemType: "book",
          returnUrl: `/books/${book.slug}`,
        },
      })
    }

    // Default: course
    const course = await prisma.course.findFirst({
      where: { OR: [{ id: itemId }, { slug: itemId }] },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        thumbnailUrl: true,
        price: true,
        originalPrice: true,
        isPremium: true,
      },
    })
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }
    const price = course.price ?? 0
    const originalPrice = course.originalPrice ?? price
    const discountPercent =
      originalPrice > price && originalPrice > 0
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0
    return NextResponse.json({
      item: {
        id: course.id,
        slug: course.slug,
        title: course.title,
        description: course.description,
        thumbnailUrl: course.thumbnailUrl,
        price,
        originalPrice,
        discountPercent,
        isFree: !course.isPremium && price <= 0,
        itemType: "course",
        returnUrl: `/courses/${course.slug}`,
      },
    })
  } catch (err: any) {
    console.error("[GET /api/checkout/item-info] error:", err)
    return NextResponse.json({ error: "Failed to load item details" }, { status: 500 })
  }
}
