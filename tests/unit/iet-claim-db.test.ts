import test from "node:test";
import assert from "node:assert/strict";

// Ensure tests run ONLY against the Docker test DB
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  "postgresql://postgres:testpassword123@127.0.0.1:54329/trillionskill_test";
process.env.DIRECT_URL = process.env.DATABASE_URL;

import { prisma } from "../../lib/prisma";
import { claimLatestGuestRun } from "../../lib/iet/claim";

const RUN_PREFIX = `iet_claim_${Date.now()}`;

test.after(async () => {
  await prisma.ietRun.deleteMany({ where: { guestKeyHash: { startsWith: RUN_PREFIX } } });
  await prisma.ietUserQuota.deleteMany({ where: { userId: { startsWith: RUN_PREFIX } } });
  await prisma.user.deleteMany({ where: { id: { startsWith: RUN_PREFIX } } });
  await prisma.$disconnect();
});

test("IET claim: two concurrent claims increment the free quota exactly once", async () => {
  const userId = `${RUN_PREFIX}_user`;
  const guestKeyHash = `${RUN_PREFIX}_guest`;
  await prisma.user.create({
    data: { id: userId, email: `${userId}@test.local`, role: "FREE" },
  });
  const run = await prisma.ietRun.create({
    data: {
      userId: null,
      guestKeyHash,
      ipHash: `${RUN_PREFIX}_ip`,
      question: "Claim race question",
      options: ["A", "B", "C", "D"],
      resultJson: {
        analysis: [
          { option: "a", option_text: "A", eliminated: true, explanation: "x" },
          { option: "b", option_text: "B", eliminated: false, explanation: "y" },
          { option: "c", option_text: "C", eliminated: true, explanation: "z" },
          { option: "d", option_text: "D", eliminated: true, explanation: "w" },
        ],
        recommended_answer: "b",
        confidence: "medium",
        overall_explanation: "race",
      },
      status: "completed",
    },
  });

  const [first, second] = await Promise.all([
    claimLatestGuestRun(userId, guestKeyHash),
    claimLatestGuestRun(userId, guestKeyHash),
  ]);

  const winners = [first, second].filter((r) => r !== null);
  assert.equal(winners.length, 1, "exactly one concurrent claim may win");
  assert.equal(winners[0]?.id, run.id);

  const quotaAfter = await prisma.ietUserQuota.findUnique({ where: { userId } });
  assert.equal(quotaAfter?.usedCount, 1, "double claim must count once");

  const claimedRows = await prisma.ietRun.count({
    where: { guestKeyHash, userId, claimedAt: { not: null } },
  });
  assert.equal(claimedRows, 1);
});

test("IET claim: a sequential second claim is a no-op and does not increment quota", async () => {
  const userId = `${RUN_PREFIX}_user_seq`;
  const guestKeyHash = `${RUN_PREFIX}_guest_seq`;
  await prisma.user.create({
    data: { id: userId, email: `${userId}@test.local`, role: "FREE" },
  });
  const run = await prisma.ietRun.create({
    data: {
      userId: null,
      guestKeyHash,
      ipHash: `${RUN_PREFIX}_ip_seq`,
      question: "Sequential claim question",
      options: ["A", "B", "C", "D"],
      resultJson: {
        analysis: [
          { option: "a", option_text: "A", eliminated: true, explanation: "x" },
          { option: "b", option_text: "B", eliminated: false, explanation: "y" },
          { option: "c", option_text: "C", eliminated: true, explanation: "z" },
          { option: "d", option_text: "D", eliminated: true, explanation: "w" },
        ],
        recommended_answer: "b",
        confidence: "medium",
        overall_explanation: "seq",
      },
      status: "completed",
    },
  });

  const first = await claimLatestGuestRun(userId, guestKeyHash);
  assert.equal(first?.id, run.id);
  const second = await claimLatestGuestRun(userId, guestKeyHash);
  assert.equal(second, null);

  const quotaAfter = await prisma.ietUserQuota.findUnique({ where: { userId } });
  assert.equal(quotaAfter?.usedCount, 1, "repeat claim must not increment quota");
});
