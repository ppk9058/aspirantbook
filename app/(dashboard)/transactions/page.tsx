import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { listTransactions } from "@/lib/transactions/service"
import TransactionsClient from "@/components/transactions/TransactionsClient"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "My Transactions | AspirantBook",
  description:
    "View every Pass, course, eBook and PYQ payment in one place, with an invoice for each successful purchase.",
  robots: { index: false, follow: false },
}

export default async function TransactionsPage() {
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/transactions")
  }

  // First page is rendered on the server so the list is present in the initial
  // HTML (no empty flash); "Load more" continues through GET /api/transactions.
  const initial = await listTransactions({ userId: session.user.id, limit: 20 }).catch(
    (err) => {
      console.error("[transactions] failed to load history:", err)
      return { items: [], nextCursor: null }
    }
  )

  return (
    <div className="px-4 py-6 sm:px-0">
      <TransactionsClient initial={initial} />
    </div>
  )
}
