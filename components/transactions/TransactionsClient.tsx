"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  Receipt,
  RotateCcw,
  XCircle,
} from "lucide-react"
import {
  TRANSACTION_PRODUCT_LABELS,
  TRANSACTION_STATUS_LABELS,
  type TransactionDto,
  type TransactionListDto,
  type TransactionStatus,
} from "@aspirantbook/shared"

type Filter = "ALL" | TransactionStatus

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "SUCCESS", label: "Successful" },
  { id: "PENDING", label: "Pending" },
  { id: "FAILED", label: "Failed" },
]

const PRODUCT_ICONS = {
  PASS: CreditCard,
  COURSE: GraduationCap,
  TEST_SERIES: FileText,
  BATCH: BookOpen,
  PYQ: FileText,
  BOOK: BookOpen,
} as const

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function formatAmount(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

function StatusBadge({ status }: { status: TransactionStatus }) {
  const styles: Record<TransactionStatus, string> = {
    SUCCESS:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
    PENDING:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
    FAILED:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900",
  }
  const icons = {
    SUCCESS: CheckCircle2,
    PENDING: Clock3,
    FAILED: XCircle,
  } as const
  const Icon = icons[status]

  return (
    <span
      data-testid={`transaction-status-${status.toLowerCase()}`}
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${styles[status]}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {TRANSACTION_STATUS_LABELS[status]}
    </span>
  )
}

export default function TransactionsClient({ initial }: { initial: TransactionListDto }) {
  const [items, setItems] = useState<TransactionDto[]>(initial.items)
  const [cursor, setCursor] = useState<string | null>(initial.nextCursor)
  const [filter, setFilter] = useState<Filter>("ALL")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const visible = useMemo(
    () => (filter === "ALL" ? items : items.filter((item) => item.status === filter)),
    [items, filter]
  )

  const counts = useMemo(() => {
    return {
      ALL: items.length,
      SUCCESS: items.filter((i) => i.status === "SUCCESS").length,
      PENDING: items.filter((i) => i.status === "PENDING").length,
      FAILED: items.filter((i) => i.status === "FAILED").length,
    } as Record<Filter, number>
  }, [items])

  async function loadMore() {
    if (!cursor || loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/transactions?cursor=${encodeURIComponent(cursor)}&limit=20`, {
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.ok || !json.data) {
        throw new Error(json?.error?.message || "Could not load more transactions.")
      }
      const next = json.data as TransactionListDto
      setItems((current) => {
        const seen = new Set(current.map((i) => i.id))
        return [...current, ...next.items.filter((i) => !seen.has(i.id))]
      })
      setCursor(next.nextCursor)
    } catch (err) {
      console.error("[transactions] failed to load more:", err)
      setError(err instanceof Error ? err.message : "Could not load more transactions.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-4" data-testid="transactions-page">
      <header className="space-y-1.5">
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          <Receipt className="h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
          My Transactions
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Every Pass, course, eBook and PYQ purchase in one place. Successful payments include a
          downloadable invoice.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Filter transactions"
        className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar"
      >
        {FILTERS.map((entry) => {
          const active = filter === entry.id
          return (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(entry.id)}
              data-testid={`transactions-filter-${entry.id.toLowerCase()}`}
              className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {entry.label}
              <span className={active ? "opacity-80" : "text-muted-foreground/70"}>
                ({counts[entry.id]})
              </span>
            </button>
          )
        })}
      </div>

      {items.length === 0 ? (
        <div
          data-testid="transactions-empty"
          className="space-y-3 rounded-2xl border border-border bg-card p-8 text-center"
        >
          <Receipt className="mx-auto h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
          <h2 className="text-base font-bold text-foreground">No transactions yet</h2>
          <p className="mx-auto max-w-sm text-xs text-muted-foreground">
            When you buy a Pass, course, eBook or paper, the payment and its invoice will appear
            here.
          </p>
          <Link
            href="/pricing"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Explore plans <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No {TRANSACTION_STATUS_LABELS[filter as TransactionStatus].toLowerCase()} transactions.
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((txn) => {
            const Icon = PRODUCT_ICONS[txn.productType] ?? Receipt
            return (
              <li
                key={txn.id}
                data-testid="transaction-row"
                className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-bold text-foreground">{txn.title}</p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                        <span>{TRANSACTION_PRODUCT_LABELS[txn.productType]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(txn.orderedAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[10px]">{txn.id}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={txn.status} />
                      <span className="text-sm font-extrabold text-foreground">
                        {formatAmount(txn.paidAmount, txn.currency)}
                      </span>
                    </div>
                    {txn.discountAmount > 0 && (
                      <span className="text-[11px] text-muted-foreground line-through">
                        {formatAmount(txn.originalAmount, txn.currency)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                  {txn.invoiceAvailable && (
                    <Link
                      href={`/transactions/${encodeURIComponent(txn.id)}/invoice`}
                      data-testid="transaction-invoice-link"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-bold text-foreground transition-colors hover:border-primary/50"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Invoice
                    </Link>
                  )}
                  {txn.status === "SUCCESS" && txn.openUrl && (
                    <Link
                      href={txn.openUrl}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                  {txn.status !== "SUCCESS" && (
                    <Link
                      href="/pricing"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-bold text-foreground transition-colors hover:border-primary/50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry purchase
                    </Link>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p>{error}</p>
            {cursor && (
              <button
                type="button"
                onClick={loadMore}
                className="min-h-11 font-bold underline underline-offset-2"
              >
                Try again
              </button>
            )}
          </div>
        </div>
      )}

      {cursor && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            data-testid="transactions-load-more"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-bold text-foreground transition-colors hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…
              </>
            ) : (
              "Load more"
            )}
          </button>
        </div>
      )}
    </div>
  )
}
