import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  Image,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ChevronLeft,
  Star,
  Globe,
  Layers,
  Award,
  Percent,
  ShoppingCart,
  CheckCircle2,
  Monitor,
  MessageSquare,
  FileText,
  ClipboardCheck,
  Trophy,
  BarChart2,
  PlayCircle,
  BookOpen,
  Clock,
  Target,
  Users,
  Sparkles,
} from "lucide-react-native";
import { Card } from "../../../components/primitives/Card";
import { Chip } from "../../../components/primitives/Chip";
import { Button } from "../../../components/primitives/Button";
import { Skeleton } from "../../../components/primitives/Skeleton";
import { EmptyState } from "../../../components/primitives/EmptyState";
import { ErrorState } from "../../../components/primitives/ErrorState";
import { SeriesTestCard } from "../../../components/exam/SeriesTestCard";
import { openWebUrl } from "../../../lib/web-links";
import { useTheme } from "../../../theme/ThemeProvider";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../lib/api";
import {
  ExamSeriesTestItemDto,
  computeDiscountPercent,
  isTestLockedForViewer,
  resolveDiscountLabel,
} from "@aspirantbook/shared";

type TestFilter = "ALL" | "FULL_MOCK" | "SECTIONAL_TEST" | "FREE";

const JOURNEY_ICONS: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  attempt: Monitor,
  discussion: MessageSquare,
  pdf: FileText,
  snapshot: ClipboardCheck,
  rank: Trophy,
  swot: BarChart2,
  video: PlayCircle,
  notes: BookOpen,
  clock: Clock,
  target: Target,
  users: Users,
  sparkles: Sparkles,
};

function getJourneyAccent(accent: string, isDark: boolean) {
  switch (accent) {
    case "orange":
      return {
        badgeBg: "#f97316",
        chipBg: isDark ? "rgba(249,115,22,0.25)" : "#fff7ed",
        chipText: isDark ? "#fed7aa" : "#9a3412",
        icon: isDark ? "#fb923c" : "#f97316",
        border: "#f97316",
      };
    case "emerald":
      return {
        badgeBg: "#059669",
        chipBg: isDark ? "rgba(16,185,129,0.25)" : "#ecfdf5",
        chipText: isDark ? "#a7f3d0" : "#065f46",
        icon: isDark ? "#34d399" : "#059669",
        border: "#059669",
      };
    case "violet":
      return {
        badgeBg: "#7c3aed",
        chipBg: isDark ? "rgba(124,58,237,0.3)" : "#f5f3ff",
        chipText: isDark ? "#ddd6fe" : "#5b21b6",
        icon: isDark ? "#a78bfa" : "#7c3aed",
        border: "#7c3aed",
      };
    case "blue":
    default:
      return {
        badgeBg: "#1448d8",
        chipBg: isDark ? "rgba(20,72,216,0.35)" : "#eff6ff",
        chipText: isDark ? "#bfdbfe" : "#1e40af",
        icon: isDark ? "#60a5fa" : "#1448d8",
        border: isDark ? "#3b82f6" : "#1448d8",
      };
  }
}

export default function ExamSeriesDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { hasActivePass } = useAuth();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<TestFilter>("ALL");
  const [bannerAspect, setBannerAspect] = useState(3);

  const seriesQuery = useQuery({
    queryKey: ["exam-series-detail", id],
    queryFn: async () => {
      if (!id) throw new Error("Series ID is required");
      const res = await api.getExamSeriesDetail(id);
      if (!res.ok) throw new Error(res.error?.message || "Failed to load series details");
      return res.data!;
    },
    enabled: Boolean(id),
  });

  const { data, isLoading, isError, error, refetch, isRefetching } = seriesQuery;

  const filteredTests = useMemo(() => {
    if (!data?.tests) return [];
    if (activeFilter === "ALL") return data.tests;
    if (activeFilter === "FREE") return data.tests.filter((t) => t.isFree || t.accessMode === "FREE");
    return data.tests.filter((t) => t.testType === activeFilter);
  }, [data?.tests, activeFilter]);

  const [unlockError, setUnlockError] = useState<string | null>(null);

  const handleUnlockOnWeb = async () => {
    setUnlockError(null);
    const slug = data?.series?.slug || id;
    const res = await openWebUrl(`/test-series/${slug}`, "series_unlock");
    if (!res.success && res.error) {
      setUnlockError(res.error);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Test Series</Text>
        </View>
        <View style={styles.content}>
          <Skeleton height={140} borderRadius={16} />
          <Skeleton height={50} borderRadius={10} />
          <Skeleton height={90} borderRadius={12} />
          <Skeleton height={90} borderRadius={12} />
        </View>
      </View>
    );
  }

  if (isError || !data) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Test Series</Text>
        </View>
        <ErrorState
          message={error?.message || "Could not load test package details"}
          onRetry={() => refetch()}
        />
      </View>
    );
  }

  const { series, tests, isEnrolled } = data;

  const seriesIsFree = Boolean(series.isFree) || series.isPro === false;
  const heroCfg = series.displayConfig?.hero;
  const journeyCfg = series.displayConfig?.journey;
  const ribbonText = heroCfg ? heroCfg.ribbonText : "ONLINE";
  const badgeText = heroCfg ? heroCfg.badgeText : "NEW";
  const showJourney = Boolean(
    journeyCfg && journeyCfg.enabled !== false && journeyCfg.steps && journeyCfg.steps.length > 0
  );

  const price = typeof series.price === "number" ? series.price : null;
  const originalPrice = typeof series.originalPrice === "number" ? series.originalPrice : null;
  const isIndividuallyPriced = typeof price === "number" && Number.isFinite(price) && price > 0;
  const hasStrikePrice =
    isIndividuallyPriced && typeof originalPrice === "number" && originalPrice > (price as number);
  const discountPercent = computeDiscountPercent(price, originalPrice);
  const discountLabel = resolveDiscountLabel(heroCfg ?? { discountLabel: "" }, price, originalPrice);

  const totalTestsCount =
    typeof series.totalTests === "number" ? series.totalTests : tests.length;
  const freeTestsCount = typeof series.freeTests === "number" ? series.freeTests : 0;
  const languagesLabel =
    series.languages && series.languages.length > 0
      ? series.languages.join(", ")
      : "English, Hindi";
  const highlights = Array.isArray(series.highlights) ? series.highlights : [];

  const showStickyBar = !isEnrolled && !hasActivePass && !seriesIsFree;
  const showHeroPrice =
    isIndividuallyPriced && !isEnrolled && !(hasActivePass && !seriesIsFree);
  const stickyPrice = isIndividuallyPriced ? `₹${(price as number).toLocaleString("en-IN")}` : null;
  const stickyOriginal = hasStrikePrice
    ? `₹${(originalPrice as number).toLocaleString("en-IN")}`
    : null;
  const stickyTitle = isIndividuallyPriced
    ? `${totalTestsCount} ${totalTestsCount === 1 ? "test" : "tests"} included`
    : "Unlock All Tests";
  const stickySubtitle = isIndividuallyPriced
    ? null
    : "Get Pass on website to access full series";
  const stickyButtonLabel = isIndividuallyPriced ? "Buy Now" : "Get Pass";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* 52px Top Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
          {series.title}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          showStickyBar ? { paddingBottom: 132 + insets.bottom } : null,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
      >
        {/* Series Overview Hero Card */}
        <Card style={styles.heroCard}>
          {(ribbonText || badgeText) && (
            <View style={styles.heroTopRow}>
              {ribbonText ? (
                <View style={[styles.ribbon, { backgroundColor: colors.primary }]}>
                  <Text style={styles.ribbonText}>{ribbonText}</Text>
                </View>
              ) : (
                <View />
              )}
              {badgeText ? (
                <View style={styles.heroBadge}>
                  <Text style={styles.heroBadgeText}>{badgeText}</Text>
                </View>
              ) : null}
            </View>
          )}

          <View style={styles.heroBody}>
            <Text style={[styles.seriesTitle, { color: colors.textPrimary }]}>
              {series.title}
            </Text>

            {series.bannerUrl ? (
              <View style={[styles.bannerWrap, { borderColor: colors.border }]}>
                <Image
                  source={{ uri: series.bannerUrl }}
                  style={[styles.bannerImage, { aspectRatio: bannerAspect }]}
                  resizeMode="contain"
                  accessibilityLabel={series.title}
                  onLoad={(event) => {
                    const source = event.nativeEvent?.source;
                    if (source?.width && source?.height) {
                      setBannerAspect(source.width / source.height);
                    }
                  }}
                />
              </View>
            ) : null}

            {/* Key Stats Strip */}
            <View style={styles.metaRow}>
              <View
                style={[
                  styles.statPill,
                  { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
                ]}
              >
                <Layers size={13} color={colors.textSecondary} />
                <Text style={[styles.statText, { color: colors.textPrimary }]}>
                  {totalTestsCount} {totalTestsCount === 1 ? "Total Test" : "Total Tests"}
                </Text>
              </View>
              {freeTestsCount > 0 && (
                <View style={[styles.statPill, styles.freeStatPill]}>
                  <Award size={13} color={isDark ? "#34d399" : "#047857"} />
                  <Text style={[styles.statText, { color: isDark ? "#6ee7b7" : "#047857" }]}>
                    {freeTestsCount} {freeTestsCount === 1 ? "FREE TEST" : "FREE TESTS"}
                  </Text>
                </View>
              )}
              <View style={[styles.statPill, styles.langStatPill]}>
                <Globe size={13} color={isDark ? "#38bdf8" : "#0369a1"} />
                <Text style={[styles.statText, { color: isDark ? "#7dd3fc" : "#0369a1" }]}>
                  {languagesLabel}
                </Text>
              </View>
              {isEnrolled && (
                <View style={[styles.statPill, styles.enrolledPill]}>
                  <CheckCircle2 size={13} color={isDark ? "#34d399" : "#047857"} />
                  <Text style={[styles.statText, { color: isDark ? "#6ee7b7" : "#047857" }]}>
                    ENROLLED
                  </Text>
                </View>
              )}
            </View>

            {/* Highlights as star bullets */}
            {highlights.length > 0 && (
              <View style={styles.highlights}>
                {highlights.map((point, idx) => (
                  <View key={idx} style={styles.highlightRow}>
                    <Star
                      size={15}
                      color={isDark ? "#fbbf24" : "#f59e0b"}
                      fill={isDark ? "rgba(251,191,36,0.25)" : "#fef3c7"}
                    />
                    <Text style={[styles.highlightText, { color: colors.textPrimary }]}>
                      {point}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {series.description ? (
              <Text style={[styles.seriesDesc, { color: colors.textSecondary }]}>
                {series.description}
              </Text>
            ) : null}

            {/* Pricing + CTA */}
            <View style={[styles.pricingBlock, { borderTopColor: colors.border }]}>
              {showHeroPrice && (
                <View style={styles.priceRow}>
                  <Text style={[styles.priceText, { color: isDark ? "#7dd3fc" : "#0f766e" }]}>
                    ₹{(price as number).toLocaleString("en-IN")}
                  </Text>
                  {hasStrikePrice && (
                    <Text style={[styles.strikeText, { color: colors.textMuted }]}>
                      ₹{(originalPrice as number).toLocaleString("en-IN")}
                    </Text>
                  )}
                  {discountLabel ? (
                    <View style={styles.discountPill}>
                      <Percent size={12} color={isDark ? "#6ee7b7" : "#047857"} />
                      <Text style={[styles.discountText, { color: isDark ? "#6ee7b7" : "#047857" }]}>
                        {discountLabel}
                      </Text>
                    </View>
                  ) : null}
                </View>
              )}

              {isEnrolled ? (
                <Button
                  title="My Tests"
                  variant="primary"
                  size="md"
                  icon={<CheckCircle2 size={16} color="#FFFFFF" />}
                  onPress={() => router.push("/my-tests" as any)}
                />
              ) : hasActivePass && !seriesIsFree ? (
                <View style={styles.passIncludedPill}>
                  <CheckCircle2 size={14} color={isDark ? "#34d399" : "#047857"} />
                  <Text style={[styles.passIncludedText, { color: isDark ? "#6ee7b7" : "#047857" }]}>
                    Included in your Pass
                  </Text>
                </View>
              ) : !seriesIsFree && isIndividuallyPriced ? (
                <Button
                  title="Buy Now"
                  variant="primary"
                  size="md"
                  icon={<ShoppingCart size={16} color="#FFFFFF" />}
                  onPress={handleUnlockOnWeb}
                  style={styles.compactBuyButton}
                />
              ) : !seriesIsFree ? (
                <Button
                  title="Get Pass"
                  variant="primary"
                  size="md"
                  icon={<Award size={16} color="#FFFFFF" />}
                  onPress={handleUnlockOnWeb}
                />
              ) : null}
            </View>
          </View>
        </Card>

        {/* Colorful six-step journey band (per-series editable in studio) */}
        {showJourney && journeyCfg && (
          <View
            accessibilityLabel="How this test series works"
            testID="series-journey-strip"
            style={[
              styles.journeyBand,
              {
                backgroundColor: isDark ? "#0f172a" : "#fff7ed",
                borderColor: isDark ? "#1e293b" : "#ffedd5",
              },
            ]}
          >
            <View style={styles.journeyHeader}>
              <Text style={[styles.journeyTitle, { color: colors.textPrimary }]}>
                {journeyCfg.heading}
                {journeyCfg.headingHighlight ? (
                  <Text style={styles.journeyHighlight}>
                    {" "}
                    {journeyCfg.headingHighlight}
                  </Text>
                ) : null}
              </Text>
            </View>

            <View style={styles.journeyGrid}>
              {journeyCfg.steps.map((step, idx) => {
                const Icon = JOURNEY_ICONS[step.icon] || Sparkles;
                const accent = getJourneyAccent(step.accent, isDark);
                return (
                  <View
                    key={step.id}
                    testID="series-journey-step"
                    style={[
                      styles.journeyStep,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderBottomColor: accent.border,
                      },
                    ]}
                  >
                    <View style={styles.journeyStepTop}>
                      <View style={[styles.journeyNumber, { backgroundColor: accent.badgeBg }]}>
                        <Text style={styles.journeyNumberText}>
                          {String(idx + 1).padStart(2, "0")}
                        </Text>
                      </View>
                      {step.badge ? (
                        <View
                          style={[styles.journeyBadge, { backgroundColor: accent.chipBg }]}
                        >
                          <Text
                            style={[styles.journeyBadgeText, { color: accent.chipText }]}
                            numberOfLines={1}
                          >
                            {step.badge}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <View
                      style={[
                        styles.journeyIconWrap,
                        {
                          backgroundColor: colors.surfaceSecondary,
                        },
                      ]}
                    >
                      <Icon size={22} color={accent.icon} />
                    </View>

                    <Text style={[styles.journeyStepTitle, { color: colors.textPrimary }]}>
                      {step.title}
                    </Text>
                    {step.description ? (
                      <Text
                        style={[styles.journeyStepDesc, { color: colors.textSecondary }]}
                      >
                        {step.description}
                      </Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Filter Chips (web match: test-series/[id]/TestSeriesDetailClient.tsx) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          style={styles.filterScroll}
        >
          <Chip
            label="All Tests"
            selected={activeFilter === "ALL"}
            onPress={() => setActiveFilter("ALL")}
          />
          <Chip
            label="Full Length"
            selected={activeFilter === "FULL_MOCK"}
            onPress={() => setActiveFilter("FULL_MOCK")}
          />
          <Chip
            label="Sectional"
            selected={activeFilter === "SECTIONAL_TEST"}
            onPress={() => setActiveFilter("SECTIONAL_TEST")}
          />
          <Chip
            label="Free Mocks"
            selected={activeFilter === "FREE"}
            onPress={() => setActiveFilter("FREE")}
          />
        </ScrollView>

        {/* Tests List */}
        <View style={styles.testsList}>
          {filteredTests.length === 0 ? (
            <EmptyState
              title="No Tests In This Section"
              description="There are currently no mock exams matching this filter tab."
              actionTitle="Show All Tests"
              onAction={() => setActiveFilter("ALL")}
            />
          ) : (
            filteredTests.map((test: ExamSeriesTestItemDto) => {
              const status = test.userStatus?.status || "NOT_STARTED";
              const isLocked = isTestLockedForViewer({
                isFree: test.isFree,
                accessMode: test.accessMode,
                seriesIsFree,
                isEnrolled,
                hasActivePass,
              });

              return (
                <SeriesTestCard
                  key={test.id}
                  test={test}
                  examName={series.examName}
                  category={series.category}
                  seriesLanguages={series.languages}
                  isLocked={isLocked}
                  isIndividuallyPriced={isIndividuallyPriced}
                  onStartTest={() => router.push(`/tests/${test.id}` as any)}
                  onResumeTest={() =>
                    router.push({
                      pathname: "/tests/[id]/runner",
                      params: { id: test.id, attemptId: test.userStatus?.attemptId || "" },
                    } as any)
                  }
                  onViewResult={() =>
                    router.push({
                      pathname: "/tests/[id]/result",
                      params: { id: test.id, attemptId: test.userStatus?.attemptId || "" },
                    } as any)
                  }
                  onRetake={() => router.push(`/tests/${test.id}` as any)}
                  onUnlock={handleUnlockOnWeb}
                  onOpenSolutions={(attemptId) =>
                    router.push({
                      pathname: "/tests/[id]/solutions",
                      params: { id: test.id, attemptId },
                    } as any)
                  }
                  onOpenLeaderboard={() =>
                    router.push({
                      pathname: "/tests/[id]/leaderboard",
                      params: { id: test.id },
                    } as any)
                  }
                />
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Enrollment Bar (not enrolled, paid series) */}
      {showStickyBar && (
        <View
          style={[
            styles.stickyBottom,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              paddingBottom: Math.max(insets.bottom, 12),
            },
          ]}
        >
          <View style={styles.stickyLeft}>
            {stickyPrice ? (
              <View style={styles.stickyPriceRow}>
                <Text style={[styles.stickyPrice, { color: colors.textPrimary }]}>
                  {stickyPrice}
                </Text>
                {stickyOriginal ? (
                  <Text style={[styles.stickyStrike, { color: colors.textMuted }]}>
                    {stickyOriginal}
                  </Text>
                ) : null}
                {discountPercent ? (
                  <View style={styles.stickyOffPill}>
                    <Text style={styles.stickyOffText}>{discountPercent}% OFF</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
            <Text
              style={[
                stickyPrice ? styles.stickyIncluded : styles.stickyTitle,
                { color: stickyPrice ? colors.textSecondary : colors.textPrimary },
              ]}
              numberOfLines={1}
            >
              {stickyTitle}
            </Text>
            {stickySubtitle ? (
              <Text
                style={[styles.stickySubtitle, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {stickySubtitle}
              </Text>
            ) : null}
            {unlockError ? (
              <Text style={[styles.stickyError, { color: colors.danger }]}>
                {unlockError}
              </Text>
            ) : null}
          </View>
          <Button
            title={stickyButtonLabel}
            variant="primary"
            size="md"
            icon={<ShoppingCart size={15} color="#FFFFFF" />}
            onPress={handleUnlockOnWeb}
            style={
              isIndividuallyPriced
                ? { ...styles.stickyButton, ...styles.compactBuyButton }
                : styles.stickyButton
            }
            textStyle={styles.stickyButtonText}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    padding: 6,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 80,
  },
  heroCard: {
    padding: 0,
    marginBottom: 16,
    overflow: "hidden",
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  ribbon: {
    borderBottomRightRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  ribbonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  heroBadge: {
    backgroundColor: "#fbbf24",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 16,
    marginTop: 10,
  },
  heroBadgeText: {
    color: "#78350f",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  heroBody: {
    padding: 16,
    gap: 12,
  },
  seriesTitle: {
    fontSize: 21,
    fontWeight: "800",
    lineHeight: 27,
  },
  bannerWrap: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  bannerImage: {
    width: "100%",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  freeStatPill: {
    backgroundColor: "rgba(16,185,129,0.1)",
    borderColor: "rgba(16,185,129,0.28)",
  },
  langStatPill: {
    backgroundColor: "rgba(14,165,233,0.1)",
    borderColor: "rgba(14,165,233,0.25)",
  },
  enrolledPill: {
    backgroundColor: "rgba(16,185,129,0.1)",
    borderColor: "rgba(16,185,129,0.28)",
  },
  statText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  highlights: {
    gap: 8,
    paddingTop: 2,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  highlightText: {
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  seriesDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  pricingBlock: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 10,
  },
  priceRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  priceText: {
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  strikeText: {
    fontSize: 14,
    fontWeight: "600",
    textDecorationLine: "line-through",
  },
  discountPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    backgroundColor: "rgba(16,185,129,0.1)",
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.25)",
  },
  discountText: {
    fontSize: 11,
    fontWeight: "800",
  },
  passIncludedPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
    backgroundColor: "rgba(16,185,129,0.12)",
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.3)",
  },
  passIncludedText: {
    fontSize: 12,
    fontWeight: "800",
  },
  journeyBand: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    marginBottom: 16,
  },
  journeyHeader: {
    marginBottom: 14,
    alignItems: "center",
  },
  journeyTitle: {
    fontSize: 18,
    fontWeight: "900",
    lineHeight: 24,
    textAlign: "center",
  },
  journeyHighlight: {
    color: "#f97316",
  },
  journeyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  journeyStep: {
    width: "48.5%",
    borderWidth: 1,
    borderBottomWidth: 4,
    borderRadius: 14,
    padding: 10,
    alignItems: "center",
  },
  journeyStepTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    alignSelf: "stretch",
    gap: 6,
    marginBottom: 8,
  },
  journeyNumber: {
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  journeyNumberText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
  },
  journeyBadge: {
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2,
    flexShrink: 1,
  },
  journeyBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  journeyIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  journeyStepTitle: {
    fontSize: 13,
    fontWeight: "900",
    textAlign: "center",
    lineHeight: 17,
  },
  journeyStepDesc: {
    fontSize: 11,
    lineHeight: 15,
    textAlign: "center",
    marginTop: 3,
  },
  filterScroll: {
    marginBottom: 14,
    marginHorizontal: -16,
  },
  filterRow: {
    paddingHorizontal: 16,
  },
  testsList: {
    gap: 0,
  },
  stickyBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  stickyLeft: {
    flex: 1,
    minWidth: 0,
  },
  stickyPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  stickyPrice: {
    fontSize: 18,
    fontWeight: "900",
  },
  stickyStrike: {
    fontSize: 12,
    textDecorationLine: "line-through",
    fontWeight: "600",
  },
  stickyOffPill: {
    backgroundColor: "rgba(16,185,129,0.14)",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  stickyOffText: {
    color: "#047857",
    fontSize: 10.5,
    fontWeight: "900",
  },
  stickyIncluded: {
    fontSize: 11.5,
    fontWeight: "600",
    marginTop: 1,
  },
  stickyTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  stickySubtitle: {
    fontSize: 11.5,
    marginTop: 2,
  },
  stickyError: {
    fontSize: 11.5,
    fontWeight: "600",
    marginTop: 3,
  },
  stickyButton: {
    flexShrink: 0,
    paddingHorizontal: 18,
  },
  stickyButtonText: {
    fontSize: 13.5,
  },
  // Compact Buy Now height (~30% shorter than the 48px md button).
  compactBuyButton: {
    minHeight: 34,
  },
});
