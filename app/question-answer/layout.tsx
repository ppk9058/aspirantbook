import DashboardShell from "@/components/layout/DashboardShell"

/**
 * Question & Answer lives inside the product shell (same header, sidebar and
 * mobile navigation as every other learning page). It used to be a standalone
 * "public" layout with its own header and a policy footer, which made it the
 * only content page without the app navigation and surfaced legal links on a
 * learning screen.
 */
export default function QuestionAnswerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardShell>{children}</DashboardShell>
}
