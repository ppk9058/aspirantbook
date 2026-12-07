import { NextRequest, NextResponse } from "next/server";
import { getViewer } from "@/lib/api/v1/viewer";
import { checkIetRateLimit } from "../_rate-limit";
import { redactIetResult } from "@/lib/iet/redaction";
import { clearGuestCookie, readExistingGuestKeyHash } from "@/lib/iet/guest-identity";
import { claimLatestGuestRun } from "@/lib/iet/claim";
import { getUserQuotaStatus } from "@/lib/iet/quota";

export async function POST(req: NextRequest) {
  try {
    const viewer = await getViewer(req);
    if (viewer.isGuest || !viewer.userId) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const userId = viewer.userId;
    const rl = await checkIetRateLimit(`iet:claim:${userId}`, 20, 60, { failClosed: true });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests.", code: "RATE_LIMITED" },
        { status: 429, headers: { "Retry-After": String(rl.remainingSeconds) } }
      );
    }

    const guestKeyHash = readExistingGuestKeyHash(req);
    if (!guestKeyHash) {
      return NextResponse.json({ claimed: false, run: null });
    }

    const claimedRun = await claimLatestGuestRun(userId, guestKeyHash);
    const sanitizedRun = claimedRun
      ? {
          ...claimedRun,
          result: redactIetResult(claimedRun.result),
        }
      : null;

    const quota = await getUserQuotaStatus(userId);
    const res = NextResponse.json({
      claimed: Boolean(sanitizedRun),
      run: sanitizedRun,
      quota,
    });
    clearGuestCookie(res);
    return res;
  } catch (err) {
    console.error("[api/iet/claim] Unhandled error", err);
    return NextResponse.json({ error: "Failed to claim guest result." }, { status: 500 });
  }
}
