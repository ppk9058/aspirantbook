"use server"

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { isCourseVisibleToUser } from "@/lib/courses/visibility"
import { checkRateLimit } from "@/lib/rate-limit"
import { getRazorpayClient, getRazorpayKeyId, isRazorpayTestMode } from "@/lib/payments/razorpay-config"
import { toMinorUnits } from "@/lib/money"
import { PASS_PRICE_PAISE } from "@/lib/payments/pass-plan"
import { hasActivePass } from "@/lib/auth/entitlements"
import { getAllBatches } from "@/lib/batches-service"
import { getIetPricing } from "@/lib/iet/pricing"

export type CheckoutItemType = "pass" | "course" | "series" | "batch" | "book" | "iet"

export interface CreateOrderParams {
    plan?: "MONTHLY" | "YEARLY"
    amount?: number // in INR Rupees (optional, verified server-side)
    courseId?: string
    courseTitle?: string
    itemType?: CheckoutItemType
    itemId?: string
    userId?: string
    couponCode?: string
}

export async function createRazorpayOrder(params: CreateOrderParams | "MONTHLY" | "YEARLY") {
    let session: any = null
    try {
        session = await auth()
    } catch {
        // Outside request scope
    }

    const isSimplePlan = typeof params === "string"
    const rawPlan = isSimplePlan ? params : params.plan
    const courseId = isSimplePlan ? undefined : params.courseId
    const rawItemType = isSimplePlan ? undefined : params.itemType
    const rawItemId = isSimplePlan ? undefined : params.itemId
    const couponCode = isSimplePlan ? undefined : params.couponCode?.trim().toUpperCase()
    const explicitUserId = isSimplePlan ? undefined : params.userId

    const resolvedItemType: CheckoutItemType = rawItemType
        ? rawItemType
        : courseId
        ? "course"
        : "pass"
    const requestedItemId = rawItemId || courseId || (resolvedItemType === "iet" ? "iet" : undefined)

    // Pass is YEARLY only (Rs 499). Non-pass orders use COURSE/ITEM plan tag.
    const plan = resolvedItemType === "pass" ? "YEARLY" : (rawPlan || "COURSE")

    const userId = session?.user?.id || explicitUserId

    if (!userId) {
        throw new Error("User must be logged in to create a payment order.")
    }

    const rl = await checkRateLimit(`payment_create_order:${userId}`, 15, 60, { failClosed: true })
    if (!rl.allowed) {
        throw new Error("Too many order requests. Please wait a moment before trying again.")
    }

    // Duplicate Pass purchase guard (server-side). A user who already holds an
    // active Pass must never be charged a second time, regardless of what the
    // client shows. Course orders remain unaffected.
    if (resolvedItemType === "pass") {
        const alreadyHasPass = await hasActivePass(userId)
        if (alreadyHasPass) {
            throw new Error("You already have an active AspirantBook Pass")
        }
    }

    const requireVerification =
        process.env.REQUIRE_EMAIL_VERIFICATION_FOR_PURCHASE === "true" ||
        (!isSimplePlan && (params as any)?.requireEmailVerification === true)

    if (requireVerification) {
        const dbUser = await prisma.user.findUnique({
            where: { id: userId },
            select: { emailVerified: true },
        })
        if (!dbUser?.emailVerified) {
            throw new Error("Please verify your email address before making a purchase.")
        }
    }

    let amountInPaise: number
    let resolvedCourse: { id: string; price: number | null; isPremium: boolean } | null = null
    let resolvedItemId: string | null = requestedItemId || null
    let couponValidation: {
        coupon: any
        originalPaise: number
        discountPaise: number
        finalPaise: number
        tempPaymentId?: string
        redemptionId?: string
    } | null = null

    // Server-side authoritative price determination
    if (resolvedItemType === "course") {
        const targetCourseLookup = requestedItemId || courseId
        if (!targetCourseLookup) {
            throw new Error("Course ID is required.")
        }
        const course = await prisma.course.findFirst({
            where: {
                OR: [{ id: targetCourseLookup }, { slug: targetCourseLookup }],
            },
            select: { id: true, price: true, isPremium: true, status: true, isPublished: true },
        })

        if (!course || !isCourseVisibleToUser(course, session?.user?.role)) {
            throw new Error("Course not found for payment order.")
        }

        resolvedCourse = course
        resolvedItemId = course.id
        const effectiveCoursePrice = course.price ?? 0

        // Check if user is already enrolled
        const existingEnrollment = await prisma.enrollment.findUnique({
            where: {
                userId_courseId: {
                    userId,
                    courseId: course.id,
                },
            },
        })
        if (existingEnrollment) {
            throw new Error("User is already enrolled in this course.")
        }

        if (effectiveCoursePrice <= 0 && !course.isPremium) {
            throw new Error("Cannot create payment order for free course.")
        }

        if (couponCode) {
            // Lock and validate coupon in transaction
            const validation = await prisma.$transaction(async (tx) => {
                const rows: any[] = await tx.$queryRaw`SELECT * FROM "Coupon" WHERE code = ${couponCode} FOR UPDATE`
                if (!rows || rows.length === 0) {
                    throw new Error("Invalid or expired coupon")
                }
                const couponRow = rows[0]
                if (!couponRow.isActive) {
                    throw new Error("Invalid or expired coupon")
                }
                const now = new Date()
                if (couponRow.validFrom && now < new Date(couponRow.validFrom)) {
                    throw new Error("Invalid or expired coupon")
                }
                if (couponRow.validUntil && now > new Date(couponRow.validUntil)) {
                    throw new Error("Invalid or expired coupon")
                }
                if (couponRow.courseId && couponRow.courseId !== course.id) {
                    throw new Error("Invalid or expired coupon")
                }

                // Check redemptions count
                const activeRedemptions = await tx.couponRedemption.count({
                    where: {
                        couponId: couponRow.id,
                        OR: [
                            { status: "REDEEMED" },
                            { status: "RESERVED", expiresAt: { gt: now } },
                        ],
                    },
                })
                if (couponRow.maxRedemptions !== null && activeRedemptions >= couponRow.maxRedemptions) {
                    throw new Error("Invalid or expired coupon")
                }

                // Check per-user limit
                const userRedemptions = await tx.couponRedemption.count({
                    where: {
                        couponId: couponRow.id,
                        userId,
                        OR: [
                            { status: "REDEEMED" },
                            { status: "RESERVED", expiresAt: { gt: now } },
                        ],
                    },
                })
                if (userRedemptions >= couponRow.perUserLimit) {
                    throw new Error("Invalid or expired coupon")
                }

                const originalPaise = Math.round(effectiveCoursePrice * 100)
                let discPaise = 0
                if (couponRow.discountType === "PERCENT") {
                    discPaise = Math.floor((originalPaise * couponRow.discountValue) / 100)
                    if (couponRow.maxDiscountAmount) {
                        discPaise = Math.min(discPaise, Math.round(Number(couponRow.maxDiscountAmount) * 100))
                    }
                } else if (couponRow.discountType === "FLAT") {
                    discPaise = Math.round(Number(couponRow.discountValue) * 100)
                    discPaise = Math.min(discPaise, originalPaise)
                }

                const finalPaise = originalPaise - discPaise
                if (finalPaise < 100) {
                    throw new Error("Invalid or expired coupon")
                }

                // Reserve redemption atomically inside the FOR UPDATE lock
                const tempPayment = await tx.payment.create({
                    data: {
                        userId,
                        amount: finalPaise / 100,
                        // B7: dual-write the exact minor-unit amount
                        amountMinor: finalPaise,
                        currency: "INR",
                        status: "PENDING",
                        paymentProvider: "RAZORPAY",
                        externalId: `temp_order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                        couponId: couponRow.id,
                        couponCode: couponRow.code,
                        originalAmount: originalPaise / 100,
                        discountAmount: discPaise / 100,
                    },
                })

                const redemption = await tx.couponRedemption.create({
                    data: {
                        couponId: couponRow.id,
                        userId,
                        courseId: course.id,
                        paymentId: tempPayment.id,
                        status: "RESERVED",
                        expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 mins
                    },
                })

                return {
                    coupon: couponRow,
                    originalPaise,
                    discountPaise: discPaise,
                    finalPaise,
                    tempPaymentId: tempPayment.id,
                    redemptionId: redemption.id,
                }
            })

            couponValidation = validation
            amountInPaise = validation.finalPaise
        } else {
            amountInPaise = Math.round(effectiveCoursePrice * 100)
        }
    } else if (resolvedItemType === "series") {
        if (!requestedItemId) throw new Error("Series ID is required.")
        const series = await prisma.examSeries.findFirst({
            where: { OR: [{ id: requestedItemId }, { slug: requestedItemId }] },
            select: { id: true, price: true },
        })
        if (!series) throw new Error("Test series not found for payment order.")
        if (series.price === null || series.price <= 0) {
            throw new Error("This test series is not individually priced.")
        }
        const existing = await prisma.examSeriesEnrollment.findUnique({
            where: { userId_seriesId: { userId, seriesId: series.id } },
            select: { status: true, enrollType: true },
        })
        if (existing?.status === "ACTIVE" && existing.enrollType === "PURCHASED") {
            throw new Error("You have already purchased this test series.")
        }
        if (await hasActivePass(userId)) {
            throw new Error("This test series is already included in your active AspirantBook Pass.")
        }
        resolvedItemId = series.id
        amountInPaise = Math.round(series.price * 100)
    } else if (resolvedItemType === "batch") {
        if (!requestedItemId) throw new Error("Batch ID is required.")
        const batches = await getAllBatches()
        const batch = batches.find((b) => b.id === requestedItemId || b.slug === requestedItemId)
        if (!batch) throw new Error("Batch not found for payment order.")
        const rawPrice = typeof batch.price === "number" ? batch.price : Number(String(batch.price || "").replace(/[^\d.]/g, ""))
        if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
            throw new Error("This batch does not have a valid price.")
        }
        const existing = await prisma.itemPurchase.findUnique({
            where: { userId_itemType_itemId: { userId, itemType: "batch", itemId: batch.id } },
            select: { id: true },
        })
        if (existing) {
            throw new Error("You have already purchased this batch.")
        }
        resolvedItemId = batch.id
        amountInPaise = Math.round(rawPrice * 100)
    } else if (resolvedItemType === "iet") {
        const ietPricing = await getIetPricing()
        if (ietPricing.price === null || ietPricing.price <= 0) {
            throw new Error("IET is currently not individually priced.")
        }
        const existing = await prisma.itemPurchase.findUnique({
            where: { userId_itemType_itemId: { userId, itemType: "iet", itemId: "iet" } },
            select: { id: true },
        })
        if (existing) {
            throw new Error("You have already purchased IET access.")
        }
        if (await hasActivePass(userId)) {
            throw new Error("IET access is already included in your active AspirantBook Pass.")
        }
        resolvedItemId = "iet"
        amountInPaise = Math.round(ietPricing.price * 100)
    } else if (resolvedItemType === "book") {
        if (!requestedItemId) throw new Error("Book ID is required.")
        const book = await prisma.book.findFirst({
            where: { OR: [{ id: requestedItemId }, { slug: requestedItemId }] },
            select: { id: true, price: true },
        })
        if (!book) throw new Error("Book not found for payment order.")
        if (book.price === null || book.price <= 0) {
            throw new Error("This book is not individually priced.")
        }
        const [existingBookPurchase, completedBookOrders] = await Promise.all([
            prisma.itemPurchase.findUnique({
                where: { userId_itemType_itemId: { userId, itemType: "book", itemId: book.id } },
                select: { id: true },
            }),
            prisma.bookOrder.findMany({
                where: { userId, status: { in: ["completed", "COMPLETED"] } },
                select: { data: true },
            }),
        ])
        const hasBookOrder = completedBookOrders.some((o) => {
            const data = (o.data && typeof o.data === "object" ? o.data : {}) as Record<string, any>
            const items = Array.isArray(data.items) ? data.items : []
            return items.some((it: any) => it?.bookId === book.id || it?.book?.id === book.id)
        })
        if (existingBookPurchase || hasBookOrder) {
            throw new Error("You have already purchased this book.")
        }
        if (await hasActivePass(userId)) {
            throw new Error("This book is already included in your active AspirantBook Pass.")
        }
        resolvedItemId = book.id
        amountInPaise = Math.round(book.price * 100)
    } else {
        // Pass subscription: Rs 499 (49,900 paise), YEARLY ONLY
        resolvedItemId = "pass"
        amountInPaise = PASS_PRICE_PAISE
    }

    // Client amount tampering check: if client sent an amount, ensure it matches server calculation
    const clientAmount = !isSimplePlan && typeof params.amount === "number" ? params.amount : null
    if (clientAmount !== null) {
        const expectedRupees = Math.round(amountInPaise / 100)
        if (Math.abs(clientAmount - expectedRupees) > 1) {
            throw new Error(`Tampered amount detected. Expected ₹${expectedRupees}, received ₹${clientAmount}.`)
        }
    }

    const options = {
        amount: amountInPaise,
        currency: "INR",
        receipt: `rcpt_${userId.slice(-6)}_${Date.now()}`,
        notes: {
            userId: userId,
            courseId: resolvedCourse?.id || "",
            itemType: resolvedItemType,
            itemId: resolvedItemId || "",
            plan,
        },
    }

    // V3: a mock order is only allowed in explicit test mode. A missing secret in
    // production must fail loudly instead of returning a fake successful order.
    let order: any
    if (isRazorpayTestMode()) {
        order = {
            id: `order_mock_${Date.now()}`,
            amount: options.amount,
            currency: options.currency,
        }
    } else {
        try {
            order = await getRazorpayClient().orders.create(options)
        } catch (error) {
            console.error("Razorpay order creation failed:", error)
            throw new Error("Failed to create Razorpay order")
        }
    }

    // Persist server-side order record and coupon redemption
    try {
        if (couponValidation?.tempPaymentId) {
            // Update externalId and razorpayOrderId on pre-reserved payment row
            await prisma.payment.update({
                where: { id: couponValidation.tempPaymentId },
                data: {
                    externalId: order.id,
                    razorpayOrderId: order.id,
                    metadata: {
                        orderId: order.id,
                        itemType: resolvedItemType,
                        itemId: resolvedItemId,
                        courseId: resolvedCourse?.id || null,
                        plan,
                        amountPaise: order.amount,
                        couponCode: couponValidation.coupon.code,
                        couponId: couponValidation.coupon.id,
                    },
                },
            })
        } else {
            await prisma.payment.create({
                data: {
                    userId,
                    amount: Number(order.amount) / 100,
                    // B7: dual-write the exact minor-unit amount
                    amountMinor: toMinorUnits(Number(order.amount) / 100, order.currency || "INR"),
                    currency: order.currency || "INR",
                    status: "PENDING",
                    paymentProvider: "RAZORPAY",
                    externalId: order.id,
                    razorpayOrderId: order.id,
                    metadata: {
                        orderId: order.id,
                        itemType: resolvedItemType,
                        itemId: resolvedItemId,
                        courseId: resolvedCourse?.id || null,
                        plan,
                        amountPaise: order.amount,
                    },
                },
            })
        }
    } catch (dbErr) {
        console.error("Failed to persist server-side payment order record:", dbErr)
    }

    return {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        // Test mode may run without credentials; production already resolved them
        // (getRazorpayClient throws when they are missing).
        keyId: getRazorpayKeyId() || (isRazorpayTestMode() ? "rzp_test_placeholder" : ""),
    }
}

