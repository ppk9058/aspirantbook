import { NextRequest } from "next/server"
import { getViewer } from "@/lib/api/v1/viewer"
import { apiError, apiSuccess, getRequestId, handleApiError } from "@/lib/api/v1/response"
import { listTransactions } from "@/lib/transactions/service"

export const dynamic = "force-dynamic"

/**
 * GET /api/transactions?cursor=<id>&limit=<n>
 *
 * One normalised history for web and Expo. Identity comes from the shared
 * viewer resolver (NextAuth cookie for the browser, Bearer token for the app),
 * so both clients see the same rows and the same shape.
 */
export async function GET(req: NextRequest) {
  const reqId = getRequestId(req)
  try {
    const viewer = await getViewer(req)
    if (!viewer.userId) {
      return apiError("UNAUTHORIZED", "Authentication required to view transactions", 401, undefined, reqId)
    }

    const url = new URL(req.url)
    const cursor = url.searchParams.get("cursor")
    const limitParam = url.searchParams.get("limit")
    const limit = limitParam ? Number(limitParam) : undefined

    const result = await listTransactions({
      userId: viewer.userId,
      cursor,
      limit: Number.isFinite(limit) ? limit : undefined,
    })

    return apiSuccess(result, 200, {}, reqId)
  } catch (err) {
    return handleApiError(err, reqId)
  }
}
