import test from "node:test";
import assert from "node:assert/strict";
import { prisma } from "../lib/prisma";
import { canAccessItem } from "../lib/auth/entitlements";
import { setIetPricing } from "../lib/iet/pricing";
import { setPlatformSetting, PLATFORM_SETTING_KEYS } from "../lib/platform-settings";

const SUFFIX = `test_${Date.now()}`;
const FREE_USER_ID = `u_free_${SUFFIX}`;
const PASS_USER_ID = `u_pass_${SUFFIX}`;
const ADMIN_USER_ID = `u_admin_${SUFFIX}`;

const PAID_COURSE_ID = `c_paid_${SUFFIX}`;
const PRICED_SERIES_ID = `s_priced_${SUFFIX}`;
const UNPRICED_SERIES_ID = `s_unpriced_${SUFFIX}`;
const PRICED_BOOK_ID = `b_priced_${SUFFIX}`;
const UNPRICED_BOOK_ID = `b_unpriced_${SUFFIX}`;
const BATCH_ID = `batch_${SUFFIX}`;

test.before(async () => {
  await prisma.user.createMany({
    data: [
      { id: FREE_USER_ID, email: `${FREE_USER_ID}@test.local`, role: "FREE" },
      { id: PASS_USER_ID, email: `${PASS_USER_ID}@test.local`, role: "FREE" },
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

  await prisma.course.create({
    data: {
      id: PAID_COURSE_ID,
      title: "Paid Course",
      slug: PAID_COURSE_ID,
      description: "desc",
      difficulty: "BEGINNER",
      isPremium: true,
      isPublished: true,
      price: 1999,
      originalPrice: 2999,
    },
  });

  await prisma.examSeries.createMany({
    data: [
      {
        id: PRICED_SERIES_ID,
        title: "Priced Series",
        slug: PRICED_SERIES_ID,
        examName: "BPSC",
        category: "Civil Services",
        isPro: true,
        isPublished: true,
        price: 499,
        originalPrice: 999,
        createdById: ADMIN_USER_ID,
      },
      {
        id: UNPRICED_SERIES_ID,
        title: "Unpriced Series",
        slug: UNPRICED_SERIES_ID,
        examName: "BPSC",
        category: "Civil Services",
        isPro: true,
        isPublished: true,
        price: null,
        originalPrice: null,
        createdById: ADMIN_USER_ID,
      },
    ],
  });

  await prisma.book.createMany({
    data: [
      {
        id: PRICED_BOOK_ID,
        slug: PRICED_BOOK_ID,
        title: "Priced Book",
        status: "published",
        price: 299,
        originalPrice: 499,
        data: {},
      },
      {
        id: UNPRICED_BOOK_ID,
        slug: UNPRICED_BOOK_ID,
        title: "Unpriced Book",
        status: "published",
        price: null,
        originalPrice: null,
        data: {},
      },
    ],
  });

  await setPlatformSetting(PLATFORM_SETTING_KEYS.batches, [
    {
      id: BATCH_ID,
      slug: BATCH_ID,
      title: "Test Batch",
      price: 3999,
      originalPrice: 5999,
    },
  ]);
});

test.after(async () => {
  await setIetPricing({ price: null, originalPrice: null });
  await prisma.itemPurchase.deleteMany({
    where: { userId: { in: [FREE_USER_ID, PASS_USER_ID, ADMIN_USER_ID] } },
  });
  await prisma.examSeriesEnrollment.deleteMany({
    where: { seriesId: { in: [PRICED_SERIES_ID, UNPRICED_SERIES_ID] } },
  });
  await prisma.enrollment.deleteMany({ where: { courseId: PAID_COURSE_ID } });
  await prisma.book.deleteMany({ where: { id: { in: [PRICED_BOOK_ID, UNPRICED_BOOK_ID] } } });
  await prisma.examSeries.deleteMany({
    where: { id: { in: [PRICED_SERIES_ID, UNPRICED_SERIES_ID] } },
  });
  await prisma.course.deleteMany({ where: { id: PAID_COURSE_ID } });
  await prisma.subscription.deleteMany({ where: { userId: PASS_USER_ID } });
  await prisma.user.deleteMany({
    where: { id: { in: [FREE_USER_ID, PASS_USER_ID, ADMIN_USER_ID] } },
  });
  await prisma.$disconnect();
});

test("ADMIN override grants access to any item", async () => {
  const res = await canAccessItem({ id: ADMIN_USER_ID, role: "ADMIN" }, "series", PRICED_SERIES_ID);
  assert.equal(res.allowed, true);
  assert.equal(res.reason, "ADMIN_OVERRIDE");
});

test("Course: Pass unlocks; Batch: Pass NEVER unlocks; individual purchase grants access", async () => {
  const courseWithPass = await canAccessItem({ id: PASS_USER_ID }, "course", PAID_COURSE_ID);
  assert.equal(courseWithPass.allowed, true);
  assert.equal(courseWithPass.reason, "SUBSCRIPTION_ACTIVE");

  const batchWithPass = await canAccessItem({ id: PASS_USER_ID }, "batch", BATCH_ID);
  assert.equal(batchWithPass.allowed, false);
  assert.equal(batchWithPass.requiresPurchase, true);

  await prisma.enrollment.create({
    data: { userId: FREE_USER_ID, courseId: PAID_COURSE_ID },
  });
  const coursePurchased = await canAccessItem({ id: FREE_USER_ID }, "course", PAID_COURSE_ID);
  assert.equal(coursePurchased.allowed, true);
  assert.equal(coursePurchased.reason, "PURCHASED");

  await prisma.itemPurchase.create({
    data: { userId: FREE_USER_ID, itemType: "batch", itemId: BATCH_ID, amount: 3999 },
  });
  const batchPurchased = await canAccessItem({ id: FREE_USER_ID }, "batch", BATCH_ID);
  assert.equal(batchPurchased.allowed, true);
  assert.equal(batchPurchased.reason, "PURCHASED");
});

test("Priced series/book/iet: Pass ALWAYS unlocks; non-Pass is locked with requiresPurchase; ItemPurchase unlocks", async () => {
  // Series: Pass unlocks
  const seriesPass = await canAccessItem({ id: PASS_USER_ID }, "series", PRICED_SERIES_ID);
  assert.equal(seriesPass.allowed, true);
  assert.equal(seriesPass.reason, "SUBSCRIPTION_ACTIVE");
  assert.equal(seriesPass.price, 499);

  // Series: non-Pass is locked with requiresPurchase
  const seriesNoPass = await canAccessItem({ id: FREE_USER_ID }, "series", PRICED_SERIES_ID);
  assert.equal(seriesNoPass.allowed, false);
  assert.equal(seriesNoPass.reason, "LOCKED");
  assert.equal(seriesNoPass.requiresPurchase, true);

  // Series: non-Pass + ItemPurchase unlocks with PURCHASED
  await prisma.itemPurchase.create({
    data: { userId: FREE_USER_ID, itemType: "series", itemId: PRICED_SERIES_ID, amount: 499 },
  });
  const seriesPurchased = await canAccessItem({ id: FREE_USER_ID }, "series", PRICED_SERIES_ID);
  assert.equal(seriesPurchased.allowed, true);
  assert.equal(seriesPurchased.reason, "PURCHASED");

  // Book: Pass unlocks even when priced
  const bookPass = await canAccessItem({ id: PASS_USER_ID }, "book", PRICED_BOOK_ID);
  assert.equal(bookPass.allowed, true);
  assert.equal(bookPass.reason, "SUBSCRIPTION_ACTIVE");

  await prisma.itemPurchase.create({
    data: { userId: FREE_USER_ID, itemType: "book", itemId: PRICED_BOOK_ID, amount: 299 },
  });
  const bookPurchased = await canAccessItem({ id: FREE_USER_ID }, "book", PRICED_BOOK_ID);
  assert.equal(bookPurchased.allowed, true);
  assert.equal(bookPurchased.reason, "PURCHASED");

  // IET priced: Pass unlocks even when priced
  await setIetPricing({ price: 199, originalPrice: 399 });
  const ietPass = await canAccessItem({ id: PASS_USER_ID }, "iet", "iet");
  assert.equal(ietPass.allowed, true);
  assert.equal(ietPass.reason, "SUBSCRIPTION_ACTIVE");

  await prisma.itemPurchase.create({
    data: { userId: FREE_USER_ID, itemType: "iet", itemId: "iet", amount: 199 },
  });
  const ietPurchased = await canAccessItem({ id: FREE_USER_ID }, "iet", "iet");
  assert.equal(ietPurchased.allowed, true);
  assert.equal(ietPurchased.reason, "PURCHASED");
});

test("Unpriced series/book/iet (price NULL): same as main for guest, free user, Pass user, ADMIN", async () => {
  await setIetPricing({ price: null, originalPrice: null });

  const sGuest = await canAccessItem(null, "series", UNPRICED_SERIES_ID);
  assert.equal(sGuest.allowed, false);
  assert.equal(sGuest.requiresPass, true);

  const sPass = await canAccessItem({ id: PASS_USER_ID }, "series", UNPRICED_SERIES_ID);
  assert.equal(sPass.allowed, true);
  assert.equal(sPass.reason, "SUBSCRIPTION_ACTIVE");

  const sFree = await canAccessItem({ id: FREE_USER_ID }, "series", UNPRICED_SERIES_ID);
  assert.equal(sFree.allowed, false);
  assert.equal(sFree.requiresPass, true);

  const sAdmin = await canAccessItem({ id: ADMIN_USER_ID, role: "ADMIN" }, "series", UNPRICED_SERIES_ID);
  assert.equal(sAdmin.allowed, true);
  assert.equal(sAdmin.reason, "ADMIN_OVERRIDE");

  const bPass = await canAccessItem({ id: PASS_USER_ID }, "book", UNPRICED_BOOK_ID);
  assert.equal(bPass.allowed, true);
  assert.equal(bPass.reason, "SUBSCRIPTION_ACTIVE");

  const bFree = await canAccessItem({ id: FREE_USER_ID }, "book", UNPRICED_BOOK_ID);
  assert.equal(bFree.allowed, false);
  assert.equal(bFree.requiresPass, true);

  const ietPass = await canAccessItem({ id: PASS_USER_ID }, "iet", "iet");
  assert.equal(ietPass.allowed, true);
  assert.equal(ietPass.reason, "SUBSCRIPTION_ACTIVE");
});
