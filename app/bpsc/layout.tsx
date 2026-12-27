import DashboardShell from "@/components/layout/DashboardShell"

export default function BpscHubLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardShell>{children}</DashboardShell>
}
