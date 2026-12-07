import { NextRequest, NextResponse } from "next/server";
import { getViewer } from "@/lib/api/v1/viewer";
import { getClientIp } from "@/lib/rate-limit";
import { checkIetRateLimit } from "../_rate-limit";
import {
  IetGuardrailError,
  sanitizeAndValidateIetInput,
} from "@/lib/iet/guardrails";
import { buildGuestPartialResult, redactIetResult } from "@/lib/iet/redaction";
import { prisma } from "@/lib/prisma";
import {
  IetParseError,
  parseQuestionText,
  validateParsedMcq,
  type ParsedMcq,
} from "@/lib/iet/parser";
import { IetLlmError, runIetElimination } from "@/lib/iet/llm";
import {
  attachGuestCookie,
  hmacSha256,
  resolveGuestIdentity,
} from "@/lib/iet/guest-identity";
import {
  IetQuotaError,
  refundQuota,
  reserveGuestQuota,
  reserveUserQuota,
} from "@/lib/iet/quota";

export async function POST(req: NextRequest) {
  try {
    const viewer = await getViewer(req);
    const isGuest = viewer.isGuest || !viewer.userId;

    const ipHash = hmacSha256(`ip:${getClientIp(req)}`);
    const rlKey = isGuest ? `iet:elim:ip:${ipHash}` : `iet:elim:user:${viewer.userId}`;
    const rl = await checkIetRateLimit(rlKey, 20, 60, { failClosed: true });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment and try again.", code: "RATE_LIMITED" },
        { status: 429, headers: { "Retry-After": String(rl.remainingSeconds) } }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
    }

    const payload = body as Record<string, unknown>;
    let mcq: ParsedMcq;
    try {
      if (typeof payload.text === "string" && payload.text.trim().length > 0 && !payload.options) {
        const cleanedText = sanitizeAndValidateIetInput(payload.text);
        mcq = parseQuestionText(cleanedText);
      } else if (payload.question !== undefined && payload.options !== undefined) {
        const qStr = typeof payload.question === "string" ? payload.question : "";
        const optArr = Array.isArray(payload.options)
          ? payload.options.map((o) => (typeof o === "string" ? o : ""))
          : [];
        const combined = `${qStr}\n${optArr.join("\n")}`;
        sanitizeAndValidateIetInput(combined);
        mcq = validateParsedMcq(
          typeof payload.question === "string" ? sanitizeAndValidateIetInput(payload.question) : payload.question,
          Array.isArray(payload.options)
            ? payload.options.map((o) => (typeof o === "string" ? sanitizeAndValidateIetInput(o) : o))
            : payload.options
        );
      } else if (payload.text !== undefined) {
        const cleanedText =
          typeof payload.text === "string"
            ? sanitizeAndValidateIetInput(payload.text)
            : payload.text;
        mcq = parseQuestionText(cleanedText);
      } else {
        return NextResponse.json(
          { error: "Provide either 'text' or both 'question' and 4 'options'." },
          { status: 400 }
        );
      }
    } catch (err) {
      if (err instanceof IetGuardrailError) {
        return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
      }
      if (err instanceof IetParseError) {
        return NextResponse.json({ error: err.message, code: "INVALID_INPUT" }, { status: 400 });
      }
      throw err;
    }

    if (isGuest) {
      const guestIdentity = resolveGuestIdentity(req);
      let reservation;
      try {
        reservation = await reserveGuestQuota(guestIdentity.guestKeyHash, guestIdentity.ipHash);
      } catch (err) {
        if (err instanceof IetQuotaError) {
          return NextResponse.json(
            {
              error: err.message,
              code: err.code,
              loginRequired: true,
            },
            { status: err.statusCode }
          );
        }
        throw err;
      }

      let llmOutput;
      try {
        llmOutput = await runIetElimination(mcq);
      } catch (err) {
        await refundQuota(reservation);
        if (err instanceof IetLlmError) {
          return NextResponse.json(
            { error: err.message, code: "LLM_UNAVAILABLE" },
            { status: err.statusCode }
          );
        }
        throw err;
      }

      const run = await prisma.ietRun.create({
        data: {
          userId: null,
          guestKeyHash: guestIdentity.guestKeyHash,
          ipHash: guestIdentity.ipHash,
          question: mcq.question,
          options: mcq.options,
          resultJson: llmOutput.result as unknown as object,
          status: "completed",
          modelUsed: llmOutput.modelUsed,
        },
        select: { id: true },
      });

      // Security invariant: NEVER include locked options, statements, conclusion,
      // recommended_answer, confidence, or S/S' scores in guest response.
      const partial = buildGuestPartialResult(llmOutput.result, mcq.options);
      const res = NextResponse.json(
        {
          runId: run.id,
          locked: true,
          loginRequired: true,
          question: mcq.question,
          partial,
        },
        { status: 200 }
      );
      if (guestIdentity.newCookieValueToSet) {
        attachGuestCookie(res, guestIdentity.newCookieValueToSet);
      }
      return res;
    }

    // Logged-in user
    const userId = viewer.userId!;
    let reservation;
    try {
      reservation = await reserveUserQuota(userId);
    } catch (err) {
      if (err instanceof IetQuotaError) {
        return NextResponse.json(
          {
            error: err.message,
            code: err.code,
            passRequired: err.code === "FREE_QUOTA_EXCEEDED",
            dailyCapReached: err.code === "PASS_DAILY_CAP_REACHED",
          },
          { status: err.statusCode }
        );
      }
      throw err;
    }

    let llmOutput;
    try {
      llmOutput = await runIetElimination(mcq);
    } catch (err) {
      await refundQuota(reservation);
      if (err instanceof IetLlmError) {
        return NextResponse.json(
          { error: err.message, code: "LLM_UNAVAILABLE" },
          { status: err.statusCode }
        );
      }
      throw err;
    }

    const run = await prisma.ietRun.create({
      data: {
        userId,
        guestKeyHash: null,
        ipHash,
        question: mcq.question,
        options: mcq.options,
        resultJson: llmOutput.result as unknown as object,
        status: "completed",
        modelUsed: llmOutput.modelUsed,
        claimedAt: new Date(),
      },
      select: { id: true, createdAt: true },
    });

    return NextResponse.json({
      runId: run.id,
      locked: false,
      question: mcq.question,
      options: mcq.options,
      result: redactIetResult(llmOutput.result),
      quota: {
        kind: reservation.kind,
        used: reservation.used,
        limit: reservation.limit,
      },
      createdAt: run.createdAt.toISOString(),
    });
  } catch (err) {
    console.error("[api/iet/eliminate] Unhandled error", err);
    return NextResponse.json(
      { error: "Unable to process elimination request right now." },
      { status: 500 }
    );
  }
}
