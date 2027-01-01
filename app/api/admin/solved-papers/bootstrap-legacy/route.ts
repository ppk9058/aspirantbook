import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { bootstrapLegacyPapersToR2AndDb } from "@/lib/pyqs/solved-admin-service"

export async function POST() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden — Admin access required" }, { status: 403 })
  }

  try {
    const results = await bootstrapLegacyPapersToR2AndDb()

    const { clearExamSolvedIndexCache } = await import("@/lib/pyqs/subject-index")
    clearExamSolvedIndexCache()
    revalidatePath("/pyqs")
    revalidatePath("/pyqs/bpsc")
    revalidatePath("/pyqs/[examId]/subject/[subject]", "page")
    revalidatePath("/pyqs/[examId]/subject/[subject]/[topic]", "page")
    revalidatePath("/bpsc")
    revalidatePath("/sitemap.xml")
    for (const r of results) {
      revalidatePath(`/pyqs/${r.slug}`)
    }

    return NextResponse.json({ ok: true, results })
  } catch (err) {
    console.error("[admin/solved-papers/bootstrap-legacy] POST failed:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bootstrap failed" },
      { status: 500 }
    )
  }
}
