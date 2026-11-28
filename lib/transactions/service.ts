import { prisma } from "@/lib/prisma"
import type { TransactionDto, TransactionListDto } from "@aspirantbook/shared"
import {
  invoiceAvailable,
  makeTransactionId,
  mapBookOrderStatus,
  mapPaymentProduct,
  mapPaymentStatus,
  parseTransactionId,
} from "./status"

/**
 * Merged transaction history.
 *
 * Three independent sources are normalised into one list:
 *  - Payment    — TrillionPass and video courses (Razorpay / Stripe)
 *  - BookOrder  — bookstore orders (eBooks)
 *  - PyqUnlock  — paid PYQ paper unlocks
 *
 * Every query is scoped to the signed-in user; the viewer id never comes from
 * the request body. Rows that are free (amount 0) are not transactions and are
 * excluded so the history only shows things the learner paid for.
 */

const MAX_PER_SOURCE = 500
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 50

interface ListParams {
  userId: string
  cursor?: string | null
  limit?: number
}

function normaliseLimit(limit?: number): number {
  if (!limit || !Number.isFinite(limit)) return DEFAULT_LIMIT
  return Math.min(Math.max(Math.trunc(limit), 1), MAX_LIMIT)
}

function money(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0
}

function metadataOf(raw: unknown): Record<string, unknown> {
  if (!raw) return {}
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw)
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {}
    } catch {
      return {}
    }
  }
  return typeof raw === "object" ? (raw as Record<string, unknown>) : {}
}

export async function listTransactions({
  userId,
  cursor,
  limit,
}: ListParams): Promise<TransactionListDto> {
  if (!userId) return { items: [], nextCursor: null }

  const take = normaliseLimit(limit)

  const [payments, bookOrders, pyqUnlocks] = await Promise.all([
    prisma.payment
      .findMany({
        where: { userId, amount: { gt: 0 } },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: MAX_PER_SOURCE,
        select: {
          id: true,
          amount: true,
          status: true,
          metadata: true,
          originalAmount: true,
          discountAmount: true,
          createdAt: true,
        },
      })
      .catch(() => []),
    prisma.bookOrder
      .findMany({
        where: { userId, finalTotal: { gt: 0 } },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: MAX_PER_SOURCE,
        select: {
          id: true,
          orderNumber: true,
          status: true,
          finalTotal: true,
          data: true,
          createdAt: true,
        },
      })
      .catch(() => []),
    prisma.pyqUnlock
      .findMany({
        where: { userId, amountPaid: { gt: 0 } },
        orderBy: [{ unlockedAt: "desc" }, { id: "desc" }],
        take: MAX_PER_SOURCE,
        select: {
          id: true,
          amountPaid: true,
          unlockedAt: true,
          paper: {
            select: {
              title: true,
              slug: true,
              category: { select: { slug: true } },
            },
          },
        },
      })
      .catch(() => []),
  ])

  // Resolve course slugs/titles for any payment that references a course.
  const courseIds = Array.from(
    new Set(
      payments
        .map((p) => metadataOf(p.metadata).courseId)
        .filter((id): id is string => typeof id === "string" && id.length > 0)
    )
  )

  const courses =
    courseIds.length > 0
      ? await prisma.course
          .findMany({
            where: { id: { in: courseIds } },
            select: { id: true, title: true, slug: true },
          })
          .catch(() => [])
      : []
  const courseById = new Map(courses.map((c) => [c.id, c]))

  const items: TransactionDto[] = []

  for (const payment of payments) {
    const meta = metadataOf(payment.metadata)
    const productType = mapPaymentProduct(meta)
    const status = mapPaymentStatus(payment.status)
    const courseId = typeof meta.courseId === "string" ? meta.courseId : null
    const course = courseId ? courseById.get(courseId) : undefined
    const courseSlug =
      (typeof meta.courseSlug === "string" && meta.courseSlug) || course?.slug || null
    const courseTitle =
      (typeof meta.courseTitle === "string" && meta.courseTitle) ||
      course?.title ||
      "Video course"

    items.push({
      id: makeTransactionId("payment", payment.id),
      productType,
      title: productType === "COURSE" ? courseTitle : "AspirantBook Pass",
      orderedAt: payment.createdAt.toISOString(),
      originalAmount: money(payment.originalAmount ?? payment.amount),
      discountAmount: money(payment.discountAmount ?? 0),
      paidAmount: money(payment.amount),
      currency: "INR",
      status,
      invoiceAvailable: invoiceAvailable(status),
      openUrl:
        productType === "COURSE" && courseSlug ? `/courses/${courseSlug}` : "/dashboard",
    })
  }

  for (const order of bookOrders) {
    const status = mapBookOrderStatus(order.status)
    const raw = metadataOf(order.data)
    const rawItems = Array.isArray(raw.items) ? raw.items : []
    const firstBook = rawItems[0] as
      | { bookId?: string; book?: { id?: string; title?: string; slug?: string } }
      | undefined
    const bookId = firstBook?.bookId || firstBook?.book?.id || null
    const titles = rawItems
      .map((item) => {
        const entry = item as { book?: { title?: string } }
        return entry.book?.title
      })
      .filter((title): title is string => typeof title === "string" && title.length > 0)
    const title =
      titles.length > 1
        ? `${titles[0]} + ${titles.length - 1} more`
        : titles[0] || `Book order ${order.orderNumber}`

    items.push({
      id: makeTransactionId("book", order.id),
      productType: "BOOK",
      title,
      orderedAt: order.createdAt.toISOString(),
      originalAmount: money(raw.originalTotal ?? order.finalTotal),
      discountAmount: Math.max(money(raw.originalTotal ?? order.finalTotal) - money(order.finalTotal), 0),
      paidAmount: money(order.finalTotal),
      currency: "INR",
      status,
      invoiceAvailable: invoiceAvailable(status),
      openUrl: bookId ? `/books/read/${bookId}` : "/books",
    })
  }

  for (const unlock of pyqUnlocks) {
    const status: TransactionDto["status"] = "SUCCESS"
    items.push({
      id: makeTransactionId("pyq", unlock.id),
      productType: "PYQ",
      title: unlock.paper?.title || "Previous year paper",
      orderedAt: unlock.unlockedAt.toISOString(),
      originalAmount: money(unlock.amountPaid),
      discountAmount: 0,
      paidAmount: money(unlock.amountPaid),
      currency: "INR",
      status,
      invoiceAvailable: true,
      openUrl:
        unlock.paper?.category?.slug && unlock.paper?.slug
          ? `/pyqs/${unlock.paper.category.slug}/${unlock.paper.slug}`
          : "/pyqs",
    })
  }

  items.sort((a, b) => {
    const byDate = Date.parse(b.orderedAt) - Date.parse(a.orderedAt)
    if (byDate !== 0) return byDate
    return b.id.localeCompare(a.id)
  })

  let start = 0
  if (cursor) {
    const index = items.findIndex((item) => item.id === cursor)
    start = index >= 0 ? index + 1 : 0
  }

  const page = items.slice(start, start + take)
  const hasMore = start + page.length < items.length

  return {
    items: page,
    nextCursor: hasMore && page.length > 0 ? page[page.length - 1].id : null,
  }
}

export interface TransactionInvoice {
  invoiceNumber: string
  orderedAt: string
  title: string
  productType: TransactionDto["productType"]
  originalAmount: number
  discountAmount: number
  paidAmount: number
  currency: TransactionDto["currency"]
  status: TransactionDto["status"]
  ownerId: string
}

/**
 * Loads one transaction for the invoice route, scoped to its owner.
 * Returns null for a missing row AND for another user's row, so the route can
 * answer with a plain 404 in both cases (no existence leak).
 */
export async function getTransactionForInvoice(
  viewerId: string,
  transactionId: string
): Promise<TransactionInvoice | null> {
  if (!viewerId || !transactionId) return null
  const parsed = parseTransactionId(transactionId)
  if (!parsed) return null

  if (parsed.source === "payment") {
    const payment = await prisma.payment.findFirst({
      where: { id: parsed.rawId, userId: viewerId },
      select: {
        id: true,
        amount: true,
        status: true,
        metadata: true,
        originalAmount: true,
        discountAmount: true,
        createdAt: true,
      },
    })
    if (!payment) return null
    const meta = metadataOf(payment.metadata)
    const productType = mapPaymentProduct(meta)
    const title =
      productType === "COURSE"
        ? (typeof meta.courseTitle === "string" && meta.courseTitle) || "Video course"
        : "AspirantBook Pass"
    return {
      invoiceNumber: `AB-${payment.id.slice(-8).toUpperCase()}`,
      orderedAt: payment.createdAt.toISOString(),
      title,
      productType,
      originalAmount: money(payment.originalAmount ?? payment.amount),
      discountAmount: money(payment.discountAmount ?? 0),
      paidAmount: money(payment.amount),
      currency: "INR",
      status: mapPaymentStatus(payment.status),
      ownerId: viewerId,
    }
  }

  if (parsed.source === "book") {
    const order = await prisma.bookOrder.findFirst({
      where: { id: parsed.rawId, userId: viewerId },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        finalTotal: true,
        data: true,
        createdAt: true,
      },
    })
    if (!order) return null
    const raw = metadataOf(order.data)
    const rawItems = Array.isArray(raw.items) ? raw.items : []
    const titles = rawItems
      .map((item) => (item as { book?: { title?: string } }).book?.title)
      .filter((title): title is string => typeof title === "string" && title.length > 0)
    return {
      invoiceNumber: order.orderNumber,
      orderedAt: order.createdAt.toISOString(),
      title: titles.length > 0 ? titles.join(", ") : `Book order ${order.orderNumber}`,
      productType: "BOOK",
      originalAmount: money(raw.originalTotal ?? order.finalTotal),
      discountAmount: Math.max(money(raw.originalTotal ?? order.finalTotal) - money(order.finalTotal), 0),
      paidAmount: money(order.finalTotal),
      currency: "INR",
      status: mapBookOrderStatus(order.status),
      ownerId: viewerId,
    }
  }

  const unlock = await prisma.pyqUnlock.findFirst({
    where: { id: parsed.rawId, userId: viewerId },
    select: {
      id: true,
      amountPaid: true,
      unlockedAt: true,
      paper: { select: { title: true } },
    },
  })
  if (!unlock) return null

  return {
    invoiceNumber: `AB-PYQ-${unlock.id.slice(-8).toUpperCase()}`,
    orderedAt: unlock.unlockedAt.toISOString(),
    title: unlock.paper?.title || "Previous year paper",
    productType: "PYQ",
    originalAmount: money(unlock.amountPaid),
    discountAmount: 0,
    paidAmount: money(unlock.amountPaid),
    currency: "INR",
    status: "SUCCESS",
    ownerId: viewerId,
  }
}
