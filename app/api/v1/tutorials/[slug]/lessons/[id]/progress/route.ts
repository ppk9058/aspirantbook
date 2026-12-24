import { NextRequest } from "next/server";
import { z } from "zod";
import { UpdateLessonProgressRequestSchema } from "@aspirantbook/shared";

const PatchLessonProgressSchema = z.object({
  percent: z.number().finite().optional(),
  completed: z.boolean().optional(),
});
import { apiSuccess, apiError, handleApiError, getRequestId } from "@/lib/api/v1/response";
import { getViewer } from "@/lib/api/v1/viewer";
import { updateLessonProgress } from "@/lib/services/tutorial.service";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  const reqId = getRequestId(req);
  try {
    const viewer = await getViewer(req);
    if (!viewer.userId) {
      return apiError("UNAUTHORIZED", "Authentication required to update lesson progress", 401, undefined, reqId);
    }

    const body = await req.json().catch(() => ({}));
    const parsed = UpdateLessonProgressRequestSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        parsed.error.errors[0]?.message || "Invalid progress payload",
        400,
        parsed.error.format(),
        reqId
      );
    }

    const { slug, id } = await params;
    await updateLessonProgress(viewer, slug, id, parsed.data);

    return apiSuccess({ success: true, message: "Progress updated" }, 200, {}, reqId);
  } catch (err: any) {
    if (err?.message?.startsWith("UNAUTHORIZED:")) {
      return apiError("UNAUTHORIZED", err.message.replace("UNAUTHORIZED:", "").trim(), 401, undefined, reqId);
    }
    return handleApiError(err, reqId);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  const reqId = getRequestId(req);
  try {
    const viewer = await getViewer(req);
    if (!viewer.userId) {
      return apiError("UNAUTHORIZED", "Authentication required to update lesson progress", 401, undefined, reqId);
    }

    const body = await req.json().catch(() => ({}));
    const parsed = PatchLessonProgressSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        parsed.error.errors[0]?.message || "Invalid progress payload",
        400,
        parsed.error.format(),
        reqId
      );
    }

    const { slug, id } = await params;
    const clampedPercent =
      typeof parsed.data.percent === "number"
        ? Math.max(0, Math.min(100, Math.round(parsed.data.percent)))
        : undefined;
    const isCompleted =
      parsed.data.completed === true ||
      (typeof clampedPercent === "number" && clampedPercent >= 90);

    await updateLessonProgress(viewer, slug, id, { completed: isCompleted });

    return apiSuccess(
      {
        success: true,
        lessonId: id,
        completed: isCompleted,
        percent: clampedPercent ?? (isCompleted ? 100 : 0),
      },
      200,
      {},
      reqId
    );
  } catch (err: any) {
    if (err?.message?.startsWith("UNAUTHORIZED:")) {
      return apiError("UNAUTHORIZED", err.message.replace("UNAUTHORIZED:", "").trim(), 401, undefined, reqId);
    }
    return handleApiError(err, reqId);
  }
}
