import { prisma } from "@/lib/prisma"
import { AppRole, normalizeAppRole } from "./roles"
import { checkPaperAccess, isPaperPaid } from "@/lib/pyqs/pyq-access"
import { getAllBatches } from "@/lib/batches-service"
import { getIetPricing } from "@/lib/iet/pricing"
import { isIndividuallyPriced } from "@/lib/pricing/is-priced"

export type AccessItemType = "course" | "batch" | "series" | "book" | "iet"

export interface AccessUser {
  id?: string | null
  role?: string | null
}

export type EntitlementReason =
  | "FREE"
  | "PURCHASED"
  | "BATCH_ENROLLED"
  | "SUBSCRIPTION_ACTIVE"
  | "TEACHER_ACCESS"
  | "ADMIN_OVERRIDE"
  | "LOCKED"

export interface EntitlementResult {
  allowed: boolean
  reason: EntitlementReason
  price?: number
  originalPrice?: number | null
  isIndividuallyPriced?: boolean
  requiresPurchase?: boolean
  requiresPass?: boolean
  message?: string
}

/**
 * Pure predicate for a single Subscription row.
 * A Pass is active only when: status ACTIVE, endDate in the future, plan not FREE.
 */
export function isActivePaidPass(
  subscription?: {
    status?: string | null
    endDate?: Date | string | null
    plan?: string | null
  } | null,
  now: Date = new Date()
): boolean {
  if (!subscription) return false
  if (subscription.status !== "ACTIVE") return false
  if (!subscription.endDate) return false

  const endDate =
    subscription.endDate instanceof Date ? subscription.endDate : new Date(subscription.endDate)
  if (Number.isNaN(endDate.getTime()) || endDate.getTime() <= now.getTime()) return false

  const plan = (subscription.plan || "").trim().toUpperCase()
  if (!plan || plan === "FREE") return false

  return true
}

/**
 * THE single source of truth for "does this user hold an active Pass?".
 *
 * Rules:
 * - No userId -> false (guests and free users never get access).
 * - Database role ADMIN -> true (platform override).
 * - The legacy `role === "PREMIUM"` shortcut is REMOVED: a PREMIUM role with no
 *   active paid Subscription row is NOT a pass holder.
 * - Otherwise: a Subscription row with status ACTIVE, endDate in the future and
 *   plan != "FREE".
 *
 * Never derive pass entitlement from the session/JWT payload, localStorage or
 * any client-supplied value.
 */
export async function hasActivePass(userId?: string | null): Promise<boolean> {
  if (!userId) return false

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    })

    // Unknown user: no entitlement.
    if (!user) return false

    if (normalizeAppRole(user.role) === "ADMIN") return true

    const now = new Date()
    const activeSub = await prisma.subscription.findFirst({
      where: {
        userId,
        status: "ACTIVE",
        endDate: { gt: now },
        plan: { not: "FREE" },
      },
      select: { status: true, endDate: true, plan: true },
    })

    return isActivePaidPass(activeSub, now)
  } catch (err) {
    // Fail closed: a database error must never grant access.
    console.error("[hasActivePass error]:", err)
    return false
  }
}

function parseNumericPrice(val: number | string | null | undefined): number | null {
  if (val === null || val === undefined) return null
  if (typeof val === "number") return Number.isFinite(val) ? val : null
  const cleaned = String(val).replace(/[^\d.]/g, "")
  if (!cleaned) return null
  const num = Number(cleaned)
  return Number.isFinite(num) ? Math.round(num) : null
}

/**
 * Central access-control function for all 5 content types:
 *   course | batch | series | book | iet
 *
 * Priority order:
 * a) Admin override -> ACCESS (ADMIN_OVERRIDE).
 * b) User individually purchased the item -> ACCESS (PURCHASED).
 * c) Item is a batch -> purchase only; Pass NEVER unlocks. (Courses keep current PR #88 behavior.)
 * d) Item is series / book / iet (or anything Pass-covered) -> active Pass ALWAYS unlocks (SUBSCRIPTION_ACTIVE),
 *    even when a custom price is set. Custom price only gives non-Pass users a way to buy that item.
 * e) Otherwise -> LOCKED (requiresPurchase if priced, requiresPass if unpriced).
 */
export async function canAccessItem(
  user: AccessUser | null | undefined,
  itemType: AccessItemType,
  itemId: string
): Promise<EntitlementResult> {
  const userId = user?.id ?? undefined

  try {
    // Admin override (DB-backed when userId is present)
    if (userId) {
      const dbUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      })
      if (dbUser && normalizeAppRole(dbUser.role) === "ADMIN") {
        return { allowed: true, reason: "ADMIN_OVERRIDE" }
      }
    } else if (user?.role && normalizeAppRole(user.role) === "ADMIN") {
      return { allowed: true, reason: "ADMIN_OVERRIDE" }
    }

    let resolvedId = itemId
    let price: number | null = null
    let originalPrice: number | null = null
    let isCourseFree = false

    if (itemType === "course") {
      const course = await prisma.course.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }] },
        select: { id: true, price: true, originalPrice: true, isPremium: true },
      })
      if (!course) {
        return { allowed: false, reason: "LOCKED", message: "Course not found" }
      }
      resolvedId = course.id
      price = course.price ?? null
      originalPrice = course.originalPrice ?? null
      isCourseFree = !course.isPremium && (price === null || price <= 0)
    } else if (itemType === "batch") {
      const batches = await getAllBatches()
      const batch = batches.find((b) => b.id === itemId || b.slug === itemId)
      if (!batch) {
        return { allowed: false, reason: "LOCKED", message: "Batch not found" }
      }
      resolvedId = batch.id
      price = parseNumericPrice(batch.price)
      originalPrice = parseNumericPrice(batch.originalPrice)
    } else if (itemType === "series") {
      const series = await prisma.examSeries.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }] },
        select: { id: true, price: true, originalPrice: true },
      })
      if (!series) {
        return { allowed: false, reason: "LOCKED", message: "Test series not found" }
      }
      resolvedId = series.id
      price = series.price ?? null
      originalPrice = series.originalPrice ?? null
    } else if (itemType === "book") {
      const book = await prisma.book.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }] },
        select: { id: true, price: true, originalPrice: true },
      })
      if (!book) {
        return { allowed: false, reason: "LOCKED", message: "Book not found" }
      }
      resolvedId = book.id
      price = book.price ?? null
      originalPrice = book.originalPrice ?? null
    } else if (itemType === "iet") {
      resolvedId = "iet"
      const ietPricing = await getIetPricing()
      price = ietPricing.price
      originalPrice = ietPricing.originalPrice
    }

    const isPriced = isIndividuallyPriced(price)

    // a) Individual purchase check
    if (userId) {
      let hasPurchased = false

      if (itemType === "course") {
        const [enrollment, purchase] = await Promise.all([
          prisma.enrollment.findUnique({
            where: { userId_courseId: { userId, courseId: resolvedId } },
            select: { id: true },
          }),
          prisma.itemPurchase.findUnique({
            where: { userId_itemType_itemId: { userId, itemType: "course", itemId: resolvedId } },
            select: { id: true },
          }),
        ])
        hasPurchased = Boolean(enrollment || purchase)
      } else if (itemType === "series") {
        const now = new Date()
        const [seriesEnrollment, purchase] = await Promise.all([
          prisma.examSeriesEnrollment.findUnique({
            where: { userId_seriesId: { userId, seriesId: resolvedId } },
            select: { status: true, enrollType: true, expiresAt: true },
          }),
          prisma.itemPurchase.findUnique({
            where: { userId_itemType_itemId: { userId, itemType: "series", itemId: resolvedId } },
            select: { id: true },
          }),
        ])
        const activeSeriesPurchase = Boolean(
          seriesEnrollment &&
            seriesEnrollment.status === "ACTIVE" &&
            seriesEnrollment.enrollType === "PURCHASED" &&
            (!seriesEnrollment.expiresAt || seriesEnrollment.expiresAt > now)
        )
        hasPurchased = Boolean(activeSeriesPurchase || purchase)
      } else if (itemType === "book") {
        const [purchase, orders] = await Promise.all([
          prisma.itemPurchase.findUnique({
            where: { userId_itemType_itemId: { userId, itemType: "book", itemId: resolvedId } },
            select: { id: true },
          }),
          prisma.bookOrder.findMany({
            where: { userId, status: { in: ["completed", "COMPLETED"] } },
            select: { data: true },
          }),
        ])
        const hasBookOrder = orders.some((o) => {
          const data = (o.data && typeof o.data === "object" ? o.data : {}) as Record<string, any>
          const items = Array.isArray(data.items) ? data.items : []
          return items.some((it: any) => it?.bookId === resolvedId || it?.book?.id === resolvedId)
        })
        hasPurchased = Boolean(purchase || hasBookOrder)
      } else {
        const purchase = await prisma.itemPurchase.findUnique({
          where: { userId_itemType_itemId: { userId, itemType, itemId: resolvedId } },
          select: { id: true },
        })
        hasPurchased = Boolean(purchase)
      }

      if (hasPurchased) {
        return {
          allowed: true,
          reason: "PURCHASED",
          price: price ?? undefined,
          originalPrice,
          isIndividuallyPriced: isPriced,
        }
      }
    }

    // b) Course -> active Pass unlocks; Batch -> purchase only (Pass never unlocks)
    if (itemType === "course" || itemType === "batch") {
      if (itemType === "course") {
        if (isCourseFree) {
          return {
            allowed: true,
            reason: "FREE",
            price: 0,
            originalPrice,
            isIndividuallyPriced: false,
          }
        }
        if (userId && (await hasActivePass(userId))) {
          return {
            allowed: true,
            reason: "SUBSCRIPTION_ACTIVE",
            price: price ?? undefined,
            originalPrice,
            isIndividuallyPriced: isPriced,
          }
        }
      }
      return {
        allowed: false,
        reason: "LOCKED",
        price: price ?? undefined,
        originalPrice,
        isIndividuallyPriced: true,
        requiresPurchase: true,
        message: `Purchase required to unlock this ${itemType}.`,
      }
    }

    // c) Series / Book / IET -> active Pass ALWAYS unlocks (even when individually priced).
    //    Custom price never blocks a Pass holder; it only lets non-Pass users buy that item.
    if (userId && (await hasActivePass(userId))) {
      return {
        allowed: true,
        reason: "SUBSCRIPTION_ACTIVE",
        price: price ?? undefined,
        originalPrice,
        isIndividuallyPriced: isPriced,
      }
    }

    // d) Non-Pass user: priced -> requiresPurchase, unpriced -> requiresPass
    if (isPriced) {
      return {
        allowed: false,
        reason: "LOCKED",
        price: price ?? undefined,
        originalPrice,
        isIndividuallyPriced: true,
        requiresPurchase: true,
        message: "Individual purchase required to unlock this item.",
      }
    }

    return {
      allowed: false,
      reason: "LOCKED",
      originalPrice,
      isIndividuallyPriced: false,
      requiresPass: true,
      message: "AspirantBook Pass required to unlock.",
    }
  } catch (err) {
    console.error("[canAccessItem error]:", err)
    return { allowed: false, reason: "LOCKED", message: "Failed to verify item access" }
  }
}

/**
 * Checks entitlement for taking a CBT test or assessment
 */
export async function checkTestAccess(
  userId: string | undefined,
  testId: string,
  userRole?: AppRole
): Promise<EntitlementResult> {
  const role = userRole || "STUDENT"

  if (!userId) {
    return {
      allowed: false,
      reason: "LOCKED",
      price: 199,
      message: "Please login to attempt this test",
    }
  }

  try {
    const test = await prisma.examTest.findUnique({
      where: { id: testId },
      select: {
        accessMode: true,
        seriesId: true,
        createdById: true,
        series: {
          select: {
            isFree: true,
            isPro: true,
          },
        },
      },
    })

    if (!test) {
      return { allowed: false, reason: "LOCKED", message: "Test not found" }
    }

    // A teacher only has free access to tests they created
    if (test.createdById === userId) {
      return { allowed: true, reason: "TEACHER_ACCESS" }
    }

    // If this test is linked to a paid PYQ paper, apply PYQ pass gate
    const linkedPaper = await prisma.pyqPaper.findFirst({
      where: { cbtTestId: testId },
      select: { id: true, accessType: true, creatorId: true },
    })

    if (linkedPaper && isPaperPaid(linkedPaper.accessType)) {
      const access = await checkPaperAccess({
        userId,
        role,
        paper: linkedPaper,
      })

      if (!access.allowed) {
        return {
          allowed: false,
          reason: "LOCKED",
          message: "This paper needs the AspirantBook Pass.",
        }
      }

      return {
        allowed: true,
        reason:
          access.reason === "PASS"
            ? "SUBSCRIPTION_ACTIVE"
            : access.reason === "ADMIN"
            ? "ADMIN_OVERRIDE"
            : access.reason === "OWNER"
            ? "TEACHER_ACCESS"
            : "PURCHASED",
      }
    }

    // Free tests are accessible to all authenticated users
    if (test.accessMode === "FREE") {
      return { allowed: true, reason: "FREE" }
    }

    return canAccessItem({ id: userId, role }, "series", test.seriesId)
  } catch (error) {
    console.error("[checkTestAccess Error]", error)
    return { allowed: false, reason: "LOCKED", message: "Failed to verify test access" }
  }
}

/**
 * Checks entitlement for entering a live classroom
 */
export async function checkLiveClassAccess(
  userId: string | undefined,
  batchSlug: string,
  userRole?: AppRole
): Promise<EntitlementResult> {
  const role = userRole || "STUDENT"

  if (role === "ADMIN") return { allowed: true, reason: "ADMIN_OVERRIDE" }
  if (role === "TEACHER") return { allowed: true, reason: "TEACHER_ACCESS" }

  return canAccessItem({ id: userId, role }, "batch", batchSlug)
}
