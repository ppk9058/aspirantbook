import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  ChevronRight,
  Search,
  BookOpen,
  Sparkles,
  Download,
  Play,
  Calendar,
} from "lucide-react-native";
import { AppShell } from "../../components/shell/AppShell";
import { Card } from "../../../src/components/primitives/Card";
import { Chip } from "../../../src/components/primitives/Chip";
import { Badge } from "../../../src/components/primitives/Badge";
import { Button } from "../../../src/components/primitives/Button";
import { Skeleton } from "../../../src/components/primitives/Skeleton";
import { EmptyState } from "../../../src/components/primitives/EmptyState";
import { ErrorState } from "../../../src/components/primitives/ErrorState";
import { useTheme } from "../../theme/ThemeProvider";
import { api } from "../../lib/api";
import { pluralize } from "../../lib/formatters";
import { PyqExamDto, PyqPaperDto } from "@aspirantbook/shared";

const EMPTY_PAPERS: PyqPaperDto[] = [];

// Replaces the old `list` container `gap: 12` so item spacing is unchanged.
const ItemGap = () => <View style={styles.separator} />;

const SOLVED_MOBILE_ENTRIES = [
  {
    slug: "71st-bpsc-prelims-solved",
    examKey: "bpsc",
    examName: "BPSC",
    year: 2025,
    edition: "71",
    title: "71st BPSC Prelims — Complete Solved Question Paper",
    solutionsUrl: "/pyqs/71st-bpsc-prelims-solved",
    answerKeyUrl: "/pyqs/71st-bpsc-prelims-solved#quick-revision-key",
  },
  {
    slug: "70th-bpsc-prelims-solved",
    examKey: "bpsc",
    examName: "BPSC",
    year: 2024,
    edition: "70",
    title: "70th BPSC Prelims — Complete Solved Question Paper",
    solutionsUrl: "/pyqs/70th-bpsc-prelims-solved",
    answerKeyUrl: "/pyqs/70th-bpsc-prelims-solved#quick-revision-key",
  },
];

type MobileMergedPyqItem = {
  key: string;
  paper: PyqPaperDto | null;
  solved: (typeof SOLVED_MOBILE_ENTRIES)[number] | null;
  year: number;
  examName: string;
  title: string;
};

function matchSolvedMobileEntry(paper: PyqPaperDto) {
  const norm = `${paper.examName} ${paper.title}`.toLowerCase();
  const isBpsc = norm.includes("bpsc") || norm.includes("bihar");
  if (!isBpsc) return null;
  const ed = norm.match(/\b(6[0-9]|7[0-9]|8[0-9])(?:st|nd|rd|th)\b/)?.[1];
  for (const entry of SOLVED_MOBILE_ENTRIES) {
    if (ed) {
      if (ed === entry.edition) return entry;
      continue;
    }
    if (paper.year === entry.year) return entry;
  }
  return null;
}

export default function PyqsScreen() {
  const router = useRouter();
  const { colors, tokens } = useTheme();
  const [selectedExamId, setSelectedExamId] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // 1. Fetch Exam Categories
  const examsQuery = useQuery({
    queryKey: ["pyq-exams-list"],
    queryFn: async () => {
      const res = await api.getPyqExams();
      if (!res.ok) throw new Error(res.error?.message || "Failed to load PYQ exams");
      return res.data || [];
    },
  });

  // 2. Fetch Papers
  const papersQuery = useQuery({
    queryKey: ["pyq-papers-list", selectedExamId],
    queryFn: async () => {
      const res = await api.getPyqPapers({
        examId: selectedExamId !== "ALL" ? selectedExamId : undefined,
      });
      if (!res.ok) throw new Error(res.error?.message || "Failed to load PYQ papers");
      return res.data || [];
    },
  });

  const isLoading = examsQuery.isLoading || papersQuery.isLoading;
  const isError = examsQuery.isError || papersQuery.isError;
  const exams = examsQuery.data || [];
  const rawPapers = papersQuery.data || [];

  const handleRefresh = () => {
    examsQuery.refetch();
    papersQuery.refetch();
  };

  const mergedPapers = useMemo<MobileMergedPyqItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = !q
      ? rawPapers
      : rawPapers.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.examName.toLowerCase().includes(q) ||
            String(p.year).includes(q)
        );

    const matchedSlugs = new Set<string>();
    const items: MobileMergedPyqItem[] = filtered.map((paper) => {
      const solved = matchSolvedMobileEntry(paper);
      if (solved) matchedSlugs.add(solved.slug);
      return {
        key: solved ? `merged-${solved.slug}-${paper.id}` : `paper-${paper.id}`,
        paper,
        solved,
        year: paper.year,
        examName: paper.examName,
        title: paper.title,
      };
    });

    const selectedExamName =
      selectedExamId === "ALL"
        ? "all"
        : (exams.find((e) => e.id === selectedExamId)?.name || "").toLowerCase();

    for (const entry of SOLVED_MOBILE_ENTRIES) {
      if (matchedSlugs.has(entry.slug)) continue;
      const matchesExam =
        selectedExamId === "ALL" ||
        selectedExamName.includes("bpsc") ||
        selectedExamName.includes("bihar");
      const matchesSearch =
        !q ||
        entry.title.toLowerCase().includes(q) ||
        entry.examName.toLowerCase().includes(q) ||
        String(entry.year).includes(q);
      if (matchesExam && matchesSearch) {
        items.push({
          key: `solved-${entry.slug}`,
          paper: null,
          solved: entry,
          year: entry.year,
          examName: entry.examName,
          title: entry.title,
        });
      }
    }

    return items.sort((a, b) => b.year - a.year);
  }, [rawPapers, searchQuery, selectedExamId, exams]);

  const showList = !isLoading && !isError && mergedPapers.length > 0;

  const renderItem = ({ item }: { item: MobileMergedPyqItem }) => {
    const { paper, solved, examName, year, title } = item;
    return (
      <Card style={styles.paperCard}>
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Badge label={examName} variant="primary" size="sm" />
            {solved ? <Badge label="Solved" variant="success" size="sm" /> : null}
          </View>
          <View style={styles.yearBadge}>
            <Calendar size={12} color={colors.textMuted} />
            <Text style={[styles.yearText, { color: colors.textMuted }]}>
              Year {year} {paper?.shift ? `(${paper.shift})` : ""}
            </Text>
          </View>
        </View>

        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{title}</Text>

        {paper?.totalQuestions ? (
          <Text style={[styles.cardMeta, { color: colors.textSecondary }]}>
            {pluralize(paper.totalQuestions, "Question")} • Official Paper
          </Text>
        ) : solved ? (
          <Text style={[styles.cardMeta, { color: colors.textSecondary }]}>
            150 Solved Questions • Official Answer Key
          </Text>
        ) : null}

        <View style={[styles.cardFooter, { borderTopColor: colors.border, flexWrap: "wrap" }]}>
          {solved ? (
            <>
              <Button
                title="View Solutions"
                variant="primary"
                size="sm"
                onPress={() => {
                  const { openWebUrl } = require("../../lib/web-links");
                  void openWebUrl(solved.solutionsUrl, "pyq_solutions");
                }}
              />
              <Button
                title="Quick Revision Key"
                variant="secondary"
                size="sm"
                onPress={() => {
                  const { openWebUrl } = require("../../lib/web-links");
                  void openWebUrl(solved.answerKeyUrl, "pyq_answer_key");
                }}
              />
            </>
          ) : null}
          {paper ? (
            <>
              <Button
                title="View Question Paper"
                variant="secondary"
                size="sm"
                onPress={() =>
                  router.push({
                    pathname: "/pyqs/pdf-view",
                    params: { paperId: paper.id, title: paper.title },
                  })
                }
              />
              <Button
                title="Download PDF"
                variant="secondary"
                size="sm"
                onPress={() =>
                  router.push({
                    pathname: "/pyqs/pdf-view",
                    params: { paperId: paper.id, title: paper.title },
                  })
                }
              />
            </>
          ) : null}
        </View>
      </Card>
    );
  };

  return (
    <AppShell testID="pyqs-screen">
      <FlatList
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(examsQuery.isRefetching || papersQuery.isRefetching)}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        data={showList ? mergedPapers : ([] as MobileMergedPyqItem[])}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemGap}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Previous Year Papers (PYQs)
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Authentic official question papers with verified solutions & CBT mock simulations
              </Text>
            </View>

            {/* Search Bar */}
            <View
              style={[
                styles.searchBar,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                  borderRadius: tokens.radius.lg,
                },
              ]}
            >
              <Search size={18} color={colors.textMuted} style={styles.searchIcon} />
              <TextInput
                style={[styles.searchInput, { color: colors.textPrimary }]}
                placeholder="Search papers by exam or year..."
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                clearButtonMode="while-editing"
              />
            </View>

            {/* Exam Category Pills */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.examPillsContainer}
            >
              <Chip
                label="All Exams"
                selected={selectedExamId === "ALL"}
                onPress={() => setSelectedExamId("ALL")}
              />
              {exams.map((e: PyqExamDto) => (
                <Chip
                  key={e.id}
                  label={`${e.name} (${e.totalPapers})`}
                  selected={selectedExamId === e.id}
                  onPress={() => setSelectedExamId(e.id)}
                />
              ))}
            </ScrollView>

            {/* Content Body */}
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <Skeleton height={110} borderRadius={12} />
                <Skeleton height={110} borderRadius={12} />
                <Skeleton height={110} borderRadius={12} />
              </View>
            ) : isError ? (
              <ErrorState
                message={papersQuery.error?.message || "Failed to load PYQ papers"}
                onRetry={handleRefresh}
              />
            ) : mergedPapers.length === 0 ? (
              <EmptyState
                title="No Papers Found"
                description="There are currently no official papers matching your criteria."
                actionTitle="Reset Search"
                onAction={() => {
                  setSelectedExamId("ALL");
                  setSearchQuery("");
                }}
              />
            ) : null}
          </>
        }
      />
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 14,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: "100%",
  },
  examPillsContainer: {
    gap: 8,
    paddingRight: 16,
    marginBottom: 16,
  },
  loadingContainer: {
    gap: 12,
  },
  list: {
    gap: 12,
  },
  separator: {
    height: 12,
  },
  paperCard: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  yearBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  yearText: {
    fontSize: 12,
    fontWeight: "600",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 22,
    marginBottom: 4,
  },
  cardMeta: {
    fontSize: 13,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
