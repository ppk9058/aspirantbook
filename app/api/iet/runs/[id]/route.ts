import { NextRequest, NextResponse } from "next/server";
import { getViewer } from "@/lib/api/v1/viewer";
import { checkIetRateLimit } from "../../_rate-limit";
import { redactIetResult } from "@/lib/iet/redaction";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = await getViewer(req);
    if (viewer.isGuest || !viewer.userId) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const userId = viewer.userId;
    const rl = await checkIetRateLimit(`iet:run:${userId}`, 60, 60);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests." }, { status: 429 });
    }

    const { id } = await context.params;
    if (!id || typeof id !== "string" || id.length > 64) {
      return NextResponse.json({ error: "Invalid run ID." }, { status: 400 });
    }

    const run = await prisma.ietRun.findFirst({
      where: {
        id,
        userId,
      },
      select: {
        id: true,
        question: true,
        options: true,
        resultJson: true,
        status: true,
        claimedAt: true,
        createdAt: true,
      },
    });

    if (!run) {
      return NextResponse.json({ error: "Run not found." }, { status: 404 });
    }

    return NextResponse.json({
      id: run.id,
      question: run.question,
      options: run.options,
      result: redactIetResult(run.resultJson),
      status: run.status,
      claimedAt: run.claimedAt?.toISOString() ?? null,
      createdAt: run.createdAt.toISOString(),
    });
  } catch (err) {
    console.error("[api/iet/runs/[id]] Unhandled error", err);
    return NextResponse.json({ error: "Failed to load run." }, { status: 500 });
  }
}
