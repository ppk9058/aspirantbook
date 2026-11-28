import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react"
import { auth } from "@/auth"
import { getTransactionForInvoice } from "@/lib/transactions/service"
import { TRANSACTION_PRODUCT_LABELS } from "@aspirantbook/shared"
import PrintInvoiceButton from "@/components/transactions/PrintInvoiceButton"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Transaction Invoice | AspirantBook",
  robots: { index: false, follow: false },
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount)
}

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
}

export default async function TransactionInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const transactionId = decodeURIComponent(id)
  const session = await auth()

  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/transactions/${encodeURIComponent(transactionId)}/invoice`)
  }

  // Ownership is enforced inside the query (`userId` in the WHERE clause): a
  // different account's id returns null, which renders the same 404 as a
  // missing row so the route never reveals whether a transaction exists.
  const invoice = await getTransactionForInvoice(session.user.id, transactionId)
  if (!invoice) notFound()

  const paid = invoice.status === "SUCCESS"

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/transactions"
          className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to transactions
        </Link>
        <PrintInvoiceButton />
      </div>

      <article
        data-testid="invoice-document"
        className="space-y-8 rounded-2xl border border-border bg-card p-5 text-foreground sm:p-8 print:border-0 print:shadow-none"
      >
        <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <p className="text-lg font-extrabold tracking-tight">AspirantBook</p>
            <p className="text-xs text-muted-foreground">
              Online learning, test series and digital books
            </p>
            <p className="text-xs text-muted-foreground">support@aspirantbook.com</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Payment receipt
            </p>
            <p className="font-mono text-sm font-bold">{invoice.invoiceNumber}</p>
            <p className="text-xs text-muted-foreground">{formatDate(invoice.orderedAt)}</p>
          </div>
        </header>

        <section className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider text-muted-foreground">Billed to</p>
            <p className="text-sm font-bold">{session.user.name || "AspirantBook learner"}</p>
            {session.user.email && <p className="text-muted-foreground">{session.user.email}</p>}
          </div>
          <div className="space-y-1 sm:text-right">
            <p className="font-bold uppercase tracking-wider text-muted-foreground">Status</p>
            {paid ? (
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Paid
              </p>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-600 dark:text-rose-400">
                <XCircle className="h-4 w-4" aria-hidden="true" /> Not completed
              </p>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Item</th>
                <th scope="col" className="px-4 py-3 text-right font-bold">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border">
                <td className="px-4 py-4">
                  <p className="text-sm font-bold">{invoice.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {TRANSACTION_PRODUCT_LABELS[invoice.productType]}
                  </p>
                </td>
                <td className="px-4 py-4 text-right font-bold">
                  {formatAmount(invoice.originalAmount)}
                </td>
              </tr>
            </tbody>
            <tfoot className="border-t border-border bg-muted/30">
              {invoice.discountAmount > 0 && (
                <tr>
                  <td className="px-4 py-2 text-muted-foreground">Discount</td>
                  <td className="px-4 py-2 text-right text-muted-foreground">
                    −{formatAmount(invoice.discountAmount)}
                  </td>
                </tr>
              )}
              <tr>
                <td className="px-4 py-3 text-sm font-extrabold">Total {paid ? "paid" : "due"}</td>
                <td className="px-4 py-3 text-right text-base font-extrabold">
                  {formatAmount(invoice.paidAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </section>

        <footer className="space-y-1 border-t border-border pt-4 text-[11px] text-muted-foreground">
          <p>
            This is a computer-generated receipt for a digital product. Digital access is granted
            to the account above immediately after a successful payment.
          </p>
          <p>
            Refunds and cancellations are governed by the{" "}
            <Link href="/refund" className="font-semibold text-primary underline underline-offset-2">
              Refund Policy
            </Link>
            .
          </p>
        </footer>
      </article>
    </div>
  )
}
