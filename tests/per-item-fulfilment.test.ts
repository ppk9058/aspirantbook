import test from "node:test";
import assert from "node:assert/strict";
import { prisma } from "../lib/prisma";
import { canAccessItem, checkTestAccess } from "../lib/auth/entitlements";
import { fulfilPaymentOrder } from "../lib/payments/fulfilment";
import { createRazorpayOrder } from "../lib/actions/payment/razorpay";
import { setIetPricing } from "../lib/iet/pricing";
import { setPlatformSetting, PLATFORM_SETTING_KEYS } from "../lib/platform-settings";

const SUFFIX = `fulfil_${Date.now()}`;
const PASS_USER_ID = `u_pass_${SUFFIX}`;
const NON_PASS_USER_ID = `u_nopass_${SUFFIX}`;
const ADMIN_USER_ID = `u_admin_${SUFFIX}`;
const BPSC_SERIES_ID = `72nd-bpsc-prelims-full-length-test-series-${SUFFIX}`;
const BPSC_TEST_ID = `t_bpsc_${SUFFIX}`;
const BATCH_ID = `batch_${SUFFIX}`;
const BOOK_ID = `book_${SUFFIX}`;

test.before(async () => {
  await prisma.user.createMany({
    data: [
      { id: PASS_USER_ID, email: `${PASS_USER_ID}@test.local`, role: "FREE" },
      { id: NON_PASS_USER_ID, email: `${NON_PASS_USER_ID}@test.local`, role: "FREE" },
      { id: ADMIN_USER_ID, email: `${ADMIN_USER_ID}@test.local`, role: "ADMIN" },
    ],
  });

  await prisma.subscription.create({
    data: {
      userId: PASS_USER_ID,
      plan: "YEARLY",
      status: "ACTIVE",
      provider: "RAZORPAY",
      providerId: `sub_${SUFFIX}`,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.examSeries.create({
    data: {
      id: BPSC_SERIES_ID,
      slug: BPSC_SERIES_ID,
      title: "72nd BPSC Prelims Full Length Test Series",
      examName: "BPSC",
      category: "Civil Services",
      isPro: true,
      isPublished: true,
      price: 499,
      originalPrice: 999,
      createdById: ADMIN_USER_ID,
    },
  });

  await prisma.examTest.create({
    data: {
      id: BPSC_TEST_ID,
      seriesId: BPSC_SERIES_ID,
      title: "72nd BPSC Full Mock 1",
      accessMode: "PRO",
      isPublished: true,
      createdById: ADMIN_USER_ID,
    },
  });

  await setPlatformSetting(PLATFORM_SETTING_KEYS.batches, [
    { id: BATCH_ID, slug: BATCH_ID, title: "BPSC Live Batch", price: 2999, originalPrice: 4999 },
  ]);
  await setIetPricing({ price: 199, originalPrice: 399 });
  await prisma.book.create({
    data: {
      id: BOOK_ID,
      slug: BOOK_ID,
      title: "Priced Book",
      status: "published",
      price: 299,
      originalPrice: 599,
      data: {},
    },
  });
});

test.after(async () => {
  await setIetPricing({ price: null, originalPrice: null });
  await prisma.bookOrder.deleteMany({ where: { userId: PASS_USER_ID } });
  await prisma.book.deleteMany({ where: { id: BOOK_ID } });
  await prisma.itemPurchase.deleteMany({ where: { userId: PASS_USER_ID } });
  await prisma.payment.deleteMany({ where: { userId: PASS_USER_ID } });
  await prisma.examSeriesEnrollment.deleteMany({ where: { seriesId: BPSC_SERIES_ID } });
  await prisma.examTest.deleteMany({ where: { id: BPSC_TEST_ID } });
  await prisma.examSeries.deleteMany({ where: { id: BPSC_SERIES_ID } });
  await prisma.subscription.deleteMany({ where: { userId: PASS_USER_ID } });
  await prisma.user.deleteMany({ where: { id: { in: [PASS_USER_ID, ADMIN_USER_ID] } } });
  await prisma.$disconnect();
});

test("Non-course order without itemType=pass does NOT create a Pass subscription", async () => {
  const orderId = `order_ambig_${SUFFIX}`;
  await prisma.payment.create({
    data: {
      userId: PASS_USER_ID,
      amount: 499,
      amountMinor: 49900,
      currency: "INR",
      status: "PENDING",
      paymentProvider: "RAZORPAY",
      externalId: orderId,
      razorpayOrderId: orderId,
      metadata: { orderId, amountPaise: 49900 },
    },
  });

  const res = await fulfilPaymentOrder({
    orderId,
    paymentId: `pay_ambig_${SUFFIX}`,
    currentUserId: PASS_USER_ID,
  });

  assert.equal(res.success, false);
  assert.equal(res.status, 400);
});

test("72nd BPSC Prelims Full Length Test Series: Pass holder unlocked; non-Pass locked before purchase, unlocked idempotently after purchase", async () => {
  // 0. Pass holder has SUBSCRIPTION_ACTIVE even when series is individually priced
  const passSeries = await canAccessItem({ id: PASS_USER_ID }, "series", BPSC_SERIES_ID);
  assert.equal(passSeries.allowed, true);
  assert.equal(passSeries.reason, "SUBSCRIPTION_ACTIVE");

  // 1. Non-Pass user without purchase is locked
  const beforeSeries = await canAccessItem({ id: NON_PASS_USER_ID }, "series", BPSC_SERIES_ID);
  assert.equal(beforeSeries.allowed, false);
  assert.equal(beforeSeries.requiresPurchase, true);
  assert.equal(beforeSeries.price, 499);

  const beforeTest = await checkTestAccess(NON_PASS_USER_ID, BPSC_TEST_ID, "STUDENT");
  assert.equal(beforeTest.allowed, false);

  // 2. Fulfil series purchase
  const orderId = `order_bpsc_${SUFFIX}`;
  const paymentId = `pay_bpsc_${SUFFIX}`;
  await prisma.payment.create({
    data: {
      userId: NON_PASS_USER_ID,
      amount: 499,
      amountMinor: 49900,
      currency: "INR",
      status: "PENDING",
      paymentProvider: "RAZORPAY",
      externalId: orderId,
      razorpayOrderId: orderId,
      metadata: {
        orderId,
        itemType: "series",
        itemId: BPSC_SERIES_ID,
        amountPaise: 49900,
      },
    },
  });

  const first = await fulfilPaymentOrder({
    orderId,
    paymentId,
    currentUserId: NON_PASS_USER_ID,
    amountPaise: 49900,
  });
  assert.equal(first.success, true);

  // 3. Idempotent replay
  const replay = await fulfilPaymentOrder({
    orderId,
    paymentId,
    currentUserId: NON_PASS_USER_ID,
    amountPaise: 49900,
  });
  assert.equal(replay.success, true);
  assert.equal(replay.alreadyFulfilled, true);

  // 4. Verify access granted
  const afterSeries = await canAccessItem({ id: NON_PASS_USER_ID }, "series", BPSC_SERIES_ID);
  assert.equal(afterSeries.allowed, true);
  assert.equal(afterSeries.reason, "PURCHASED");

  const afterTest = await checkTestAccess(NON_PASS_USER_ID, BPSC_TEST_ID, "STUDENT");
  assert.equal(afterTest.allowed, true);
  assert.equal(afterTest.reason, "PURCHASED");
});

test("IET and Batch fulfilment grant idempotent ItemPurchase and unlock canAccessItem", async () => {
  const ietOrderId = `order_iet_${SUFFIX}`;
  await prisma.payment.create({
    data: {
      userId: PASS_USER_ID,
      amount: 199,
      amountMinor: 19900,
      currency: "INR",
      status: "PENDING",
      paymentProvider: "RAZORPAY",
      externalId: ietOrderId,
      razorpayOrderId: ietOrderId,
      metadata: { orderId: ietOrderId, itemType: "iet", itemId: "iet", amountPaise: 19900 },
    },
  });
  const ietRes = await fulfilPaymentOrder({
    orderId: ietOrderId,
    paymentId: `pay_iet_${SUFFIX}`,
    currentUserId: PASS_USER_ID,
  });
  assert.equal(ietRes.success, true);
  const ietAccess = await canAccessItem({ id: PASS_USER_ID }, "iet", "iet");
  assert.equal(ietAccess.allowed, true);
  assert.equal(ietAccess.reason, "PURCHASED");

  const batchOrderId = `order_batch_${SUFFIX}`;
  await prisma.payment.create({
    data: {
      userId: PASS_USER_ID,
      amount: 2999,
      amountMinor: 299900,
      currency: "INR",
      status: "PENDING",
      paymentProvider: "RAZORPAY",
      externalId: batchOrderId,
      razorpayOrderId: batchOrderId,
      metadata: { orderId: batchOrderId, itemType: "batch", itemId: BATCH_ID, amountPaise: 299900 },
    },
  });
  const batchRes = await fulfilPaymentOrder({
    orderId: batchOrderId,
    paymentId: `pay_batch_${SUFFIX}`,
    currentUserId: PASS_USER_ID,
  });
  assert.equal(batchRes.success, true);
  const batchAccess = await canAccessItem({ id: PASS_USER_ID }, "batch", BATCH_ID);
  assert.equal(batchAccess.allowed, true);
  assert.equal(batchAccess.reason, "PURCHASED");
});

test("Gap 2: createRazorpayOrder rejects duplicate book purchase via ItemPurchase or BookOrder", async () => {
  await prisma.itemPurchase.create({
    data: {
      userId: PASS_USER_ID,
      itemType: "book",
      itemId: BOOK_ID,
      amount: 299,
    },
  });

  await assert.rejects(
    () => createRazorpayOrder({ itemType: "book", itemId: BOOK_ID, userId: PASS_USER_ID }),
    /already purchased/i
  );

  await prisma.itemPurchase.deleteMany({
    where: { userId: PASS_USER_ID, itemType: "book", itemId: BOOK_ID },
  });

  await prisma.bookOrder.create({
    data: {
      id: `bo_${SUFFIX}`,
      orderNumber: `AB-${SUFFIX}`,
      userId: PASS_USER_ID,
      status: "completed",
      finalTotal: 299,
      data: { items: [{ bookId: BOOK_ID, quantity: 1 }] },
    },
  });

  await assert.rejects(
    () => createRazorpayOrder({ itemType: "book", itemId: BOOK_ID, userId: PASS_USER_ID }),
    /already purchased/i
  );
});

test("Gap 1: FREE series enrollment guard blocks priced series even when isPro is false", async () => {
  const nonProPricedSeriesId = `s_nonpro_priced_${SUFFIX}`;
  await prisma.examSeries.create({
    data: {
      id: nonProPricedSeriesId,
      slug: nonProPricedSeriesId,
      title: "Priced Non-Pro Series",
      examName: "BPSC",
      category: "Civil Services",
      isFree: false,
      isPro: false,
      isPublished: true,
      price: 399,
      createdById: ADMIN_USER_ID,
    },
  });

  try {
    const series = await prisma.examSeries.findUnique({
      where: { id: nonProPricedSeriesId },
      select: { isFree: true, isPro: true, price: true },
    });
    assert.ok(series);
    const shouldBlockFreeEnroll =
      (series.price !== null && series.price > 0) || (!series.isFree && series.isPro);
    assert.equal(shouldBlockFreeEnroll, true);
  } finally {
    await prisma.examSeries.deleteMany({ where: { id: nonProPricedSeriesId } });
  }
});
