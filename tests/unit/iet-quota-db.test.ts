import test from "node:test";
import assert from "node:assert/strict";

// Ensure tests run ONLY against the Docker test DB
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  "postgresql://postgres:testpassword123@127.0.0.1:54329/trillionskill_test";
process.env.DIRECT_URL = process.env.DATABASE_URL;

import { prisma } from "../../lib/prisma";
import {
  getUtcDayString,
  IetQuotaError,
  reserveGuestQuota,
  reserveUserQuota,
} from "../../lib/iet/quota";

const RUN_PREFIX = `iet_qtest_${Date.now()}`;

test.after(async () => {
  await prisma.ietGuestQuota.deleteMany({
    where: { keyHash: { contains: RUN_PREFIX } },
  });
  await prisma.ietUserQuota.deleteMany({
    where: { userId: { startsWith: RUN_PREFIX } },
  });
  await prisma.ietUsageDay.deleteMany({
    where: { userId: { startsWith: RUN_PREFIX } },
  });
  await prisma.subscription.deleteMany({
    where: { userId: { startsWith: RUN_PREFIX } },
  });
  await prisma.user.deleteMany({
    where: { id: { startsWith: RUN_PREFIX } },
  });
  await prisma.$disconnect();
});

test("Guest quota: allows 1, blocks cookie-cleared retry from same IP, and is race-safe", async () => {
  const ipHash = `${RUN_PREFIX}_ip1`;
  const cookie1 = `${RUN_PREFIX}_cookie1`;
  const cookie2 = `${RUN_PREFIX}_cookie2`;

  // 5 parallel requests from same IP + cookie1 -> only 1 succeeds
  const results = await Promise.allSettled([
    reserveGuestQuota(cookie1, ipHash),
    reserveGuestQuota(cookie1, ipHash),
    reserveGuestQuota(cookie1, ipHash),
    reserveGuestQuota(cookie1, ipHash),
    reserveGuestQuota(cookie1, ipHash),
  ]);
  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected");
  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 4);

  // Clearing cookies (new cookie2) from same IP must STILL be blocked
  await assert.rejects(
    () => reserveGuestQuota(cookie2, ipHash),
    (err: unknown) => err instanceof IetQuotaError && err.code === "GUEST_LIMIT_REACHED"
  );
});

test("Free user quota: allows 5 total and enforces atomicity under parallel requests", async () => {
  const userId = `${RUN_PREFIX}_freeuser`;
  await prisma.user.create({
    data: {
      id: userId,
      email: `${userId}@test.local`,
      role: "FREE",
    },
  });

  // 8 parallel requests -> exactly 5 succeed, 3 fail with FREE_QUOTA_EXCEEDED
  const results = await Promise.allSettled(
    Array.from({ length: 8 }, () => reserveUserQuota(userId))
  );
  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];

  assert.equal(fulfilled.length, 5);
  assert.equal(rejected.length, 3);
  for (const r of rejected) {
    assert.ok(r.reason instanceof IetQuotaError);
    assert.equal(r.reason.code, "FREE_QUOTA_EXCEEDED");
  }
});

test("Pass holder quota: enforces daily cap atomically", async () => {
  const userId = `${RUN_PREFIX}_passuser`;
  await prisma.user.create({
    data: {
      id: userId,
      email: `${userId}@test.local`,
      role: "FREE",
    },
  });
  await prisma.subscription.create({
    data: {
      userId,
      plan: "YEARLY",
      status: "ACTIVE",
      provider: "RAZORPAY",
      providerId: `sub_${userId}`,
      startDate: new Date(Date.now() - 86_400_000),
      endDate: new Date(Date.now() + 86_400_000 * 30),
    },
  });

  const day = getUtcDayString();
  // Seed usage at 48/50
  await prisma.ietUsageDay.create({
    data: {
      id: `ietday_${userId}_${day}`,
      userId,
      day,
      count: 48,
    },
  });

  // 4 parallel requests -> only 2 succeed (49, 50), 2 fail with PASS_DAILY_CAP_REACHED
  const results = await Promise.allSettled(
    Array.from({ length: 4 }, () => reserveUserQuota(userId))
  );
  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];

  assert.equal(fulfilled.length, 2);
  assert.equal(rejected.length, 2);
  for (const r of rejected) {
    assert.ok(r.reason instanceof IetQuotaError);
    assert.equal(r.reason.code, "PASS_DAILY_CAP_REACHED");
  }
});
