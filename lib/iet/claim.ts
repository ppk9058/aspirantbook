/**
 * Server-side claim of the latest unclaimed guest IET run.
 *
 * Idempotent by construction:
 *  - `updateMany` is a conditional atomic update (`userId IS NULL AND claimedAt IS NULL`).
 *    Under READ COMMITTED only one concurrent transaction can flip the row; the
 *    others re-check the predicate after the lock and update 0 rows.
 *  - The free-quota increment happens only after the row flip succeeds, so a
 *    double claim increments the user's free quota exactly once.
 */
import { prisma } from "@/lib/prisma";

export interface ClaimedIetRun {
  id: string;
  question: string;
  options: unknown;
  result: unknown;
  status: string;
  createdAt: string;
  claimedAt: string;
}

export async function claimLatestGuestRun(
  userId: string,
  guestKeyHash: string
): Promise<ClaimedIetRun | null> {
  return prisma.$transaction(async (tx) => {
    const unclaimed = await tx.ietRun.findFirst({
      where: {
        guestKeyHash,
        userId: null,
        claimedAt: null,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!unclaimed) {
      return null;
    }

    const now = new Date();
    // Atomic conditional update: only one concurrent claim can win.
    const updated = await tx.ietRun.updateMany({
      where: {
        id: unclaimed.id,
        userId: null,
        claimedAt: null,
      },
      data: {
        userId,
        claimedAt: now,
      },
    });

    if (updated.count === 0) {
      return null;
    }

    // Claimed guest run counts as 1 of the user's free MCQs (exactly once).
    await tx.$executeRaw`
      INSERT INTO "IetUserQuota" ("userId", "usedCount", "updatedAt")
      VALUES (${userId}, 1, NOW())
      ON CONFLICT ("userId") DO UPDATE
      SET "usedCount" = "IetUserQuota"."usedCount" + 1, "updatedAt" = NOW()
    `;

    return {
      id: unclaimed.id,
      question: unclaimed.question,
      options: unclaimed.options,
      result: unclaimed.resultJson,
      status: unclaimed.status,
      createdAt: unclaimed.createdAt.toISOString(),
      claimedAt: now.toISOString(),
    };
  });
}
