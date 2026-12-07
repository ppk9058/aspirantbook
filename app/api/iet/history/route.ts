import { NextRequest, NextResponse } from "next/server";
import { getViewer } from "@/lib/api/v1/viewer";
import { checkIetRateLimit } from "../_rate-limit";
import { redactIetResult } from "@/lib/iet/redaction";
import { prisma } from "@/lib/prisma";
import { getUserQuotaStatus } from "@/lib/iet/quota";

export async function GET(req: NextRequest) {
  try {
    const viewer = await getViewer(req);
    if (viewer.isGuest || !viewer.userId) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const userId = viewer.userId;
    const rl = await checkIetRateLimit(`iet:history:${userId}`, 60, 60);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests." }, { status: 429 });
    }

    const [runs, quota] = await Promise.all([
      prisma.ietRun.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          question: true,
          options: true,
          resultJson: true,
          status: true,
          claimedAt: true,
          createdAt: true,
        },
      }),
      getUserQuotaStatus(userId),
    ]);

    return NextResponse.json({
      runs: runs.map((r) => ({
        id: r.id,
        question: r.question,
        options: r.options,
        result: redactIetResult(r.resultJson),
        status: r.status,
        claimedAt: r.claimedAt?.toISOString() ?? null,
        createdAt: r.createdAt.toISOString(),
      })),
      quota,
    });
  } catch (err) {
    console.error("[api/iet/history] Unhandled error", err);
    return NextResponse.json({ error: "Failed to load history." }, { status: 500 });
  }
}
