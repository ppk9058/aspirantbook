import React, { useMemo, useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import { Receipt, ExternalLink, Download, ArrowRight } from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import {
  TRANSACTION_PRODUCT_LABELS,
  TRANSACTION_STATUS_LABELS,
  type TransactionStatus,
} from "@aspirantbook/shared";
import { AppShell } from "../components/shell/AppShell";
import { Card } from "../components/primitives/Card";
import { Badge } from "../components/primitives/Badge";
import { Button } from "../components/primitives/Button";
import { Skeleton } from "../components/primitives/Skeleton";
import { useTheme } from "../theme/ThemeProvider";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { openWebUrl } from "../lib/web-links";

type Filter = "ALL" | TransactionStatus;

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "SUCCESS", label: "Successful" },
  { id: "PENDING", label: "Pending" },
  { id: "FAILED", label: "Failed" },
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(amount: number): string {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(amount)}`;
}

/**
 * Transaction history on the app. Reads the same normalised endpoint as the web
 * (/api/transactions), so the rows and statuses can never drift between the two
 * clients. Invoices open the web receipt in the in-app browser.
 */
export default function TransactionsScreen() {
  const { colors, tokens } = useTheme();
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [browserError, setBrowserError] = useState<string | null>(null);

  const transactionsQuery = useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      const res = await api.getTransactions({ limit: 50 });
      if (!res.ok || !res.data) {
        throw new Error(res.error?.message || "Failed to load transactions");
      }
      return res.data;
    },
    enabled: Boolean(user),
  });

  const items = transactionsQuery.data?.items || [];
  const visible = useMemo(
    () => (filter === "ALL" ? items : items.filter((item) => item.status === filter)),
    [items, filter]
  );

  const statusVariant = (status: TransactionStatus) =>
    status === "SUCCESS" ? "success" : status === "PENDING" ? "warning" : "danger";

  const openInvoice = async (id: string) => {
    setBrowserError(null);
    const res = await openWebUrl(
      `/transactions/${encodeURIComponent(id)}/invoice`,
      "app_transactions"
    );
    if (!res.success) {
      setBrowserError(res.message || res.error || "Could not open the invoice.");
    }
  };

  const openProduct = async (url: string | null) => {
    if (!url) return;
    setBrowserError(null);
    const res = await openWebUrl(url, "app_transactions");
    if (!res.success) {
      setBrowserError(res.message || res.error || "Could not open this purchase.");
    }
  };

  return (
    <AppShell testID="transactions-screen">
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Receipt size={22} color={colors.primary} />
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              My Transactions
            </Text>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Pass, course, eBook and PYQ payments with an invoice for every successful
            purchase.
          </Text>
          {browserError && (
            <Text style={{ color: colors.danger, marginTop: 8, fontSize: 13 }}>
              {browserError}
            </Text>
          )}
        </View>

        {!user ? (
          <Card style={styles.infoCard}>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              Sign in to view your transactions and invoices.
            </Text>
          </Card>
        ) : (
          <>
            <View style={styles.filters}>
              {FILTERS.map((entry) => {
                const active = entry.id === filter;
                return (
                  <TouchableOpacity
                    key={entry.id}
                    onPress={() => setFilter(entry.id)}
                    testID={`transactions-filter-${entry.id.toLowerCase()}`}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? colors.primary : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                        borderRadius: tokens.radius.xl,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? "#FFFFFF" : colors.textSecondary,
                        fontSize: 12,
                        fontWeight: "700",
                      }}
                    >
                      {entry.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {transactionsQuery.isLoading ? (
              <View style={styles.list}>
                <Skeleton height={84} />
                <Skeleton height={84} />
                <Skeleton height={84} />
              </View>
            ) : transactionsQuery.isError ? (
              <Card style={styles.infoCard}>
                <Text style={[styles.infoText, { color: colors.danger }]}>
                  {transactionsQuery.error instanceof Error
                    ? transactionsQuery.error.message
                    : "Could not load transactions."}
                </Text>
                <Button
                  title="Try again"
                  onPress={() => transactionsQuery.refetch()}
                  variant="secondary"
                  size="md"
                  testID="transactions-retry"
                />
              </Card>
            ) : items.length === 0 ? (
              <Card style={styles.infoCard}>
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  No transactions yet
                </Text>
                <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                  When you buy a Pass, course, eBook or paper, the payment and its
                  invoice will appear here.
                </Text>
                <Button
                  title="Explore plans"
                  onPress={() => openProduct("/pricing")}
                  variant="primary"
                  size="md"
                  iconRight={<ArrowRight size={16} color="#FFFFFF" />}
                  testID="transactions-explore"
                />
              </Card>
            ) : visible.length === 0 ? (
              <Card style={styles.infoCard}>
                <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                  No {filter.toLowerCase()} transactions.
                </Text>
              </Card>
            ) : (
              <View style={styles.list}>
                {visible.map((txn) => (
                  <Card key={txn.id} style={styles.row} testID="transaction-row">
                    <View style={styles.rowTop}>
                      <View style={styles.rowInfo}>
                        <Text
                          style={[styles.rowTitle, { color: colors.textPrimary }]}
                          numberOfLines={2}
                        >
                          {txn.title}
                        </Text>
                        <Text style={[styles.rowMeta, { color: colors.textMuted }]}>
                          {TRANSACTION_PRODUCT_LABELS[txn.productType]} ·{" "}
                          {formatDate(txn.orderedAt)}
                        </Text>
                      </View>
                      <View style={styles.rowAmount}>
                        <Badge
                          label={TRANSACTION_STATUS_LABELS[txn.status]}
                          variant={statusVariant(txn.status)}
                          size="sm"
                        />
                        <Text style={[styles.amount, { color: colors.textPrimary }]}>
                          {formatAmount(txn.paidAmount)}
                        </Text>
                      </View>
                    </View>

                    <View style={[styles.rowActions, { borderTopColor: colors.border }]}>
                      {txn.invoiceAvailable && (
                        <TouchableOpacity
                          onPress={() => openInvoice(txn.id)}
                          testID="transaction-invoice"
                          style={styles.action}
                        >
                          <Download size={14} color={colors.primary} />
                          <Text style={[styles.actionText, { color: colors.primary }]}>
                            Invoice
                          </Text>
                        </TouchableOpacity>
                      )}
                      {txn.status === "SUCCESS" && txn.openUrl && (
                        <TouchableOpacity
                          onPress={() => openProduct(txn.openUrl)}
                          testID="transaction-open"
                          style={styles.action}
                        >
                          <ExternalLink size={14} color={colors.textSecondary} />
                          <Text style={[styles.actionText, { color: colors.textSecondary }]}>
                            Open
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </Card>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  header: { gap: 6 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 22, fontWeight: "800" },
  subtitle: { fontSize: 13, lineHeight: 19 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filterChip: {
    minHeight: 44,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  list: { gap: 12 },
  row: { gap: 10 },
  rowTop: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  rowInfo: { flex: 1, gap: 3 },
  rowTitle: { fontSize: 14, fontWeight: "700" },
  rowMeta: { fontSize: 11 },
  rowAmount: { alignItems: "flex-end", gap: 4 },
  amount: { fontSize: 14, fontWeight: "800" },
  rowActions: { flexDirection: "row", gap: 16, borderTopWidth: 1, paddingTop: 10 },
  action: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44 },
  actionText: { fontSize: 12, fontWeight: "700" },
  infoCard: { gap: 10, alignItems: "flex-start" },
  infoText: { fontSize: 13, lineHeight: 19 },
  emptyTitle: { fontSize: 16, fontWeight: "800" },
});
