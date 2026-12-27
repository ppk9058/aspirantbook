import { prisma } from "@/lib/prisma";
import { isStripeConfigured } from "@/lib/payments/stripe";
import { getPaymentMode } from "@/lib/payments/razorpay-config";
import { getPersistBackend } from "@/lib/storage/persist-backend";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { execSync } from "child_process";

function getGitCommitSha(): string {
  if (process.env.GIT_COMMIT) return process.env.GIT_COMMIT.trim();
  if (process.env.NEXT_PUBLIC_GIT_COMMIT) return process.env.NEXT_PUBLIC_GIT_COMMIT.trim();
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.trim();
  try {
    return execSync("git rev-parse HEAD", { encoding: "utf-8", timeout: 1000 }).trim();
  } catch {
    return "unknown";
  }
}

export interface MigrationHealthStatus {
  applied: number;
  pending: number | null;
  available: boolean;
}

function countMigrationsOnDisk(migrationsDir: string): number | null {
  try {
    if (!fs.existsSync(migrationsDir)) {
      return null;
    }
    return fs.readdirSync(migrationsDir).filter((f) => {
      try {
        return fs.existsSync(path.join(migrationsDir, f, "migration.sql"));
      } catch {
        return false;
      }
    }).length;
  } catch {
    return null;
  }
}

function hasValidHealthDetailsToken(reqHeaders?: Headers | null): boolean {
  const requiredToken = process.env.HEALTH_DETAILS_TOKEN?.trim();
  if (!requiredToken || !reqHeaders) {
    return false;
  }
  const headerToken =
    reqHeaders.get("x-health-details-token") ||
    reqHeaders.get("health-details-token") ||
    "";
  if (!headerToken) {
    return false;
  }
  const expected = Buffer.from(requiredToken);
  const actual = Buffer.from(headerToken);
  if (expected.length !== actual.length) {
    return false;
  }
  return crypto.timingSafeEqual(expected, actual);
}

// 60-second in-memory cache for migration status
let cachedMigrationStatus: (MigrationHealthStatus & { cachedAt: number }) | null = null;

export function resetMigrationHealthCache(): void {
  cachedMigrationStatus = null;
}

export async function getMigrationStatus(
  migrationsDir = path.join(process.cwd(), "prisma/migrations")
): Promise<MigrationHealthStatus> {
  const now = Date.now();
  const isDefaultDir = migrationsDir === path.join(process.cwd(), "prisma/migrations");
  if (isDefaultDir && cachedMigrationStatus && now - cachedMigrationStatus.cachedAt < 60_000) {
    return {
      applied: cachedMigrationStatus.applied,
      pending: cachedMigrationStatus.pending,
      available: cachedMigrationStatus.available,
    };
  }

  const onDisk = countMigrationsOnDisk(migrationsDir);

  try {
    const appliedRes: any[] = await prisma.$queryRaw`
      SELECT count(*)::int as count FROM "_prisma_migrations" WHERE "finished_at" IS NOT NULL
    `;
    const applied = Number(appliedRes[0]?.count ?? 0);
    const result: MigrationHealthStatus =
      onDisk === null
        ? { applied, pending: null, available: false }
        : { applied, pending: Math.max(0, onDisk - applied), available: true };

    if (isDefaultDir) {
      cachedMigrationStatus = { ...result, cachedAt: now };
    }
    return result;
  } catch {
    if (isDefaultDir && cachedMigrationStatus) {
      return {
        applied: cachedMigrationStatus.applied,
        pending: cachedMigrationStatus.pending,
        available: cachedMigrationStatus.available,
      };
    }
    return { applied: 0, pending: onDisk, available: false };
  }
}

export async function getHealthPayload(reqHeaders?: Headers | null): Promise<Record<string, any>> {
  const start = Date.now();
  let dbStatus = "healthy";
  let dbLatencyMs = 0;

  try {
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    dbLatencyMs = Date.now() - dbStart;
  } catch {
    dbStatus = "unreachable";
  }

  const stripeOk = isStripeConfigured();
  const razorpayOk = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  const paymentsConfigured = stripeOk || razorpayOk;
  const commit = getGitCommitSha();

  const includeDetails = hasValidHealthDetailsToken(reqHeaders);

  const responsePayload: Record<string, any> = {
    status: dbStatus === "healthy" ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    commit,
    uptime: Math.round(process.uptime()),
    database: {
      status: dbStatus,
      latencyMs: dbLatencyMs,
    },
    payments: paymentsConfigured ? "configured" : "not configured",
    paymentMode: getPaymentMode(),
    totalLatencyMs: Date.now() - start,
  };

  if (includeDetails) {
    const migrationStatus = await getMigrationStatus();
    responsePayload.migrations = {
      applied: migrationStatus.applied,
      pending: migrationStatus.pending,
      available: migrationStatus.available,
    };
    responsePayload.paymentsConfigured = paymentsConfigured;
    responsePayload.storageBackend = getPersistBackend();
    responsePayload.emailProviders = {
      brevo: Boolean(process.env.BREVO_API_KEY),
      resend: Boolean(process.env.RESEND_API_KEY),
    };
  }

  return responsePayload;
}
