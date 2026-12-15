/**
 * Atomic quota enforcement for IET:
 * - Guest: 1 free MCQ per guestKeyHash AND per ipHash (clearing cookies cannot bypass IP).
 * - Logged-in non-Pass user: IET_FREE_QUOTA (default 5) lifetime MCQs.
 * - Pass holder: IET_PASS_DAILY_CAP (default 50) MCQs per UTC day.
 */
import { prisma } from "@/lib/prisma";
import { canAccessItem } from "@/lib/auth/entitlements";

export function getIetFreeQuota(): number {
  const parsed = Number.parseInt(process.env.IET_FREE_QUOTA ?? "5", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5;
}

export function getIetPassDailyCap(): number {
  const parsed = Number.parseInt(process.env.IET_PASS_DAILY_CAP ?? "50", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 50;
}

export const IET_GUEST_QUOTA = 1;

export type IetQuotaErrorCode =
  | "GUEST_LIMIT_REACHED"
  | "FREE_QUOTA_EXCEEDED"
  | "PASS_DAILY_CAP_REACHED";

export class IetQuotaError extends Error {
  public readonly code: IetQuotaErrorCode;
  public readonly statusCode: number;

  constructor(code: IetQuotaErrorCode, statusCode: number, message: string) {
    super(message);
    this.name = "IetQuotaError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface QuotaReservation {
  kind: "guest" | "free_user" | "pass_user";
  userId?: string;
  guestKeyHash?: string;
  ipHash?: string;
  day?: string;
  used: number;
  limit: number;
}

export function getUtcDayString(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Atomically check and increment guest quota for both IP hash and guest key hash.
 * If either has already reached 1, the transaction rolls back and throws GUEST_LIMIT_REACHED.
 */
export async function reserveGuestQuota(
  guestKeyHash: string,
  ipHash: string
): Promise<QuotaReservation> {
  const ipKey = `ip:${ipHash}`;
  const guestKey = `guest:${guestKeyHash}`;

  return prisma.$transaction(async (tx) => {
    const ipRows = await tx.$queryRaw<Array<{ usedCount: number }>>`
      INSERT INTO "IetGuestQuota" ("keyHash", "usedCount", "createdAt", "updatedAt")
      VALUES (${ipKey}, 1, NOW(), NOW())
      ON CONFLICT ("keyHash") DO UPDATE
      SET "usedCount" = "IetGuestQuota"."usedCount" + 1, "updatedAt" = NOW()
      WHERE "IetGuestQuota"."usedCount" < ${IET_GUEST_QUOTA}
      RETURNING "usedCount"
    `;
    if (ipRows.length === 0) {
      throw new IetQuotaError(
        "GUEST_LIMIT_REACHED",
        403,
        "Free guest limit reached. Please log in to continue."
      );
    }

    const guestRows = await tx.$queryRaw<Array<{ usedCount: number }>>`
      INSERT INTO "IetGuestQuota" ("keyHash", "usedCount", "createdAt", "updatedAt")
      VALUES (${guestKey}, 1, NOW(), NOW())
      ON CONFLICT ("keyHash") DO UPDATE
      SET "usedCount" = "IetGuestQuota"."usedCount" + 1, "updatedAt" = NOW()
      WHERE "IetGuestQuota"."usedCount" < ${IET_GUEST_QUOTA}
      RETURNING "usedCount"
    `;
    if (guestRows.length === 0) {
      throw new IetQuotaError(
        "GUEST_LIMIT_REACHED",
        403,
        "Free guest limit reached. Please log in to continue."
      );
    }

    return {
      kind: "guest",
      guestKeyHash,
      ipHash,
      used: 1,
      limit: IET_GUEST_QUOTA,
    };
  });
}

/**
 * Atomically check and increment quota for a logged-in user (Pass or Free).
 */
export async function reserveUserQuota(userId: string): Promise<QuotaReservation> {
  const access = await canAccessItem({ id: userId }, "iet", "iet");
  const hasUnlimitedAccess = access.allowed;

  if (hasUnlimitedAccess) {
    const cap = getIetPassDailyCap();
    const day = getUtcDayString();
    const id = `ietday_${userId}_${day}`;

    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      INSERT INTO "IetUsageDay" ("id", "userId", "day", "count", "updatedAt")
      VALUES (${id}, ${userId}, ${day}, 1, NOW())
      ON CONFLICT ("userId", "day") DO UPDATE
      SET "count" = "IetUsageDay"."count" + 1, "updatedAt" = NOW()
      WHERE "IetUsageDay"."count" < ${cap}
      RETURNING "count"
    `;

    if (rows.length === 0) {
      throw new IetQuotaError(
        "PASS_DAILY_CAP_REACHED",
        429,
        "Daily limit reached, try tomorrow."
      );
    }

    return {
      kind: "pass_user",
      userId,
      day,
      used: rows[0].count,
      limit: cap,
    };
  }

  const freeLimit = getIetFreeQuota();
  const rows = await prisma.$queryRaw<Array<{ usedCount: number }>>`
    INSERT INTO "IetUserQuota" ("userId", "usedCount", "updatedAt")
    VALUES (${userId}, 1, NOW())
    ON CONFLICT ("userId") DO UPDATE
    SET "usedCount" = "IetUserQuota"."usedCount" + 1, "updatedAt" = NOW()
    WHERE "IetUserQuota"."usedCount" < ${freeLimit}
    RETURNING "usedCount"
  `;

  if (rows.length === 0) {
    throw new IetQuotaError(
      "FREE_QUOTA_EXCEEDED",
      403,
      "You have used all your free Elimination Techniques runs. Get AspirantBook Pass to continue."
    );
  }

  return {
    kind: "free_user",
    userId,
    used: rows[0].usedCount,
    limit: freeLimit,
  };
}

/**
 * Best-effort refund if the LLM call fails after reserving a slot.
 */
export async function refundQuota(reservation: QuotaReservation): Promise<void> {
  try {
    if (reservation.kind === "guest" && reservation.guestKeyHash && reservation.ipHash) {
      await prisma.$executeRaw`
        UPDATE "IetGuestQuota"
        SET "usedCount" = GREATEST(0, "usedCount" - 1), "updatedAt" = NOW()
        WHERE "keyHash" IN (${`ip:${reservation.ipHash}`}, ${`guest:${reservation.guestKeyHash}`})
      `;
    } else if (reservation.kind === "pass_user" && reservation.userId && reservation.day) {
      await prisma.$executeRaw`
        UPDATE "IetUsageDay"
        SET "count" = GREATEST(0, "count" - 1), "updatedAt" = NOW()
        WHERE "userId" = ${reservation.userId} AND "day" = ${reservation.day}
      `;
    } else if (reservation.kind === "free_user" && reservation.userId) {
      await prisma.$executeRaw`
        UPDATE "IetUserQuota"
        SET "usedCount" = GREATEST(0, "usedCount" - 1), "updatedAt" = NOW()
        WHERE "userId" = ${reservation.userId}
      `;
    }
  } catch (err) {
    console.error("[iet-quota] Failed to refund quota after LLM error", err);
  }
}

export async function getUserQuotaStatus(userId: string) {
  const access = await canAccessItem({ id: userId }, "iet", "iet");
  const isPass = access.allowed;
  const freeLimit = getIetFreeQuota();
  const dailyCap = getIetPassDailyCap();
  const day = getUtcDayString();

  const [userQuota, usageDay] = await Promise.all([
    prisma.ietUserQuota.findUnique({ where: { userId }, select: { usedCount: true } }),
    prisma.ietUsageDay.findUnique({
      where: { userId_day: { userId, day } },
      select: { count: true },
    }),
  ]);

  return {
    hasActivePass: isPass,
    freeUsed: userQuota?.usedCount ?? 0,
    freeLimit,
    dailyUsed: usageDay?.count ?? 0,
    dailyCap,
  };
}
