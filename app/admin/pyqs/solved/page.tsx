import { readFileSync } from "node:fs"
import path from "node:path"
import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { getSolvedAdminStatus } from "@/lib/pyqs/solved-admin-service"
import { SolvedPaperAdminClient } from "@/components/admin/pyqs/SolvedPaperAdminClient"

export const dynamic = "force-dynamic"

export default async function AdminSolvedPapersPage() {
  const session = await auth()
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/")
  }

  let initialStatus
  let loadError: string | null = null
  try {
    initialStatus = await getSolvedAdminStatus()
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Could not load solved paper status."
    initialStatus = {
      r2Configured: false,
      bootstrapComplete: false,
      legacySlugs: [
        "67th-bpsc-prelims-solved",
        "68th-bpsc-prelims-solved",
        "69th-bpsc-prelims-solved",
        "70th-bpsc-prelims-solved",
        "71st-bpsc-prelims-solved",
      ],
      missingBootstrapSlugs: [
        "67th-bpsc-prelims-solved",
        "68th-bpsc-prelims-solved",
        "69th-bpsc-prelims-solved",
        "70th-bpsc-prelims-solved",
        "71st-bpsc-prelims-solved",
      ],
      legacyStatuses: [],
      papers: [],
    }
  }

  let sampleTemplate = ""
  try {
    sampleTemplate = readFileSync(
      path.join(process.cwd(), "docs", "templates", "solved-paper-template.md"),
      "utf-8"
    )
  } catch {
    sampleTemplate = "# Sample template unavailable on disk."
  }

  return (
    <SolvedPaperAdminClient
      initialStatus={initialStatus}
      initialError={loadError}
      sampleTemplate={sampleTemplate}
    />
  )
}
