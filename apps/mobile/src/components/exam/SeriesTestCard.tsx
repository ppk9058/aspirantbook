import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import {
  Star,
  Lock,
  PencilLine,
  Target,
  Clock,
  Globe,
  BookOpen,
  ChevronDown,
  CheckCircle2,
  BarChart2,
  Play,
  RotateCcw,
  FileText,
} from "lucide-react-native";
import {
  ExamSeriesTestItemDto,
  formatTestTypeKicker,
  resolveTestCardBullets,
  resolveTestCardTitleSize,
} from "@aspirantbook/shared";
import { Card } from "../primitives/Card";
import { Button } from "../primitives/Button";
import { useTheme } from "../../theme/ThemeProvider";

export interface SeriesTestCardProps {
  test: ExamSeriesTestItemDto;
  examName?: string | null;
  category?: string | null;
  seriesLanguages?: string[];
  isLocked: boolean;
  isIndividuallyPriced: boolean;
  onStartTest: () => void;
  onResumeTest: () => void;
  onViewResult: () => void;
  onRetake: () => void;
  onUnlock: () => void;
  onOpenSolutions: (attemptId: string) => void;
  onOpenLeaderboard: () => void;
}

/**
 * Learner-facing test card matching the approved standalone rounded card:
 * kicker, title + FREE/PRO badge, two bullets, coloured meta pills,
 * Solutions/Rankings pills and View Syllabus + primary action aligned in the
 * bottom row on every screen size.
 */
export function SeriesTestCard({
  test,
  examName,
  category,
  seriesLanguages,
  isLocked,
  isIndividuallyPriced,
  onStartTest,
  onResumeTest,
  onViewResult,
  onRetake,
  onUnlock,
  onOpenSolutions,
  onOpenLeaderboard,
}: SeriesTestCardProps) {
  const { colors, isDark } = useTheme();
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const [syllabusLang, setSyllabusLang] = useState<"en" | "hi">("en");

  const status = test.userStatus?.status || "NOT_STARTED";
  const attemptId = test.userStatus?.attemptId || "";
  const isSubmitted = status === "SUBMITTED";
  const isInProgress = status === "IN_PROGRESS";
  const canViewSolutions = isSubmitted && Boolean(attemptId);
  const canViewLeaderboard = isSubmitted && Boolean(attemptId);

  const kicker = formatTestTypeKicker(test.testType);
  const bullets = resolveTestCardBullets(examName, category);
  const isFreeBadge = Boolean(test.isFree || test.accessMode === "FREE");
  const titleFontSize = {
    default: 16,
    compact: 15,
    small: 14,
    tiny: 13,
  }[resolveTestCardTitleSize(test.title)];

  const hasSyllabusEn = Boolean(test.syllabus?.trim());
  const hasSyllabusHi = Boolean(test.syllabusHi?.trim());
  const hasBothLanguages = hasSyllabusEn && hasSyllabusHi;
  const displayedSyllabus = hasBothLanguages
    ? syllabusLang === "hi"
      ? test.syllabusHi
      : test.syllabus
    : hasSyllabusEn
    ? test.syllabus
    : test.syllabusHi;

  const questions = typeof test.totalQuestions === "number" && test.totalQuestions > 0 ? test.totalQuestions : null;
  const marks = typeof test.totalMarks === "number" && test.totalMarks > 0 ? test.totalMarks : null;
  const duration = typeof test.durationMinutes === "number" && test.durationMinutes > 0 ? test.durationMinutes : null;
  const languagesLabel =
    test.languages && test.languages.length > 0
      ? test.languages.join(", ")
      : seriesLanguages && seriesLanguages.length > 0
      ? seriesLanguages.join(", ")
      : "English, Hindi";

  const pillSurface = isDark ? "rgba(99,102,241,0.18)" : "#eef2ff";
  const pillText = isDark ? "#a5b4fc" : "#4338ca";
  const violetSurface = isDark ? "rgba(139,92,246,0.18)" : "#f5f3ff";
  const violetText = isDark ? "#c4b5fd" : "#6d28d9";
  const amberSurface = isDark ? "rgba(245,158,11,0.18)" : "#fffbeb";
  const amberText = isDark ? "#fcd34d" : "#92400e";
  const tealSurface = isDark ? "rgba(20,184,166,0.18)" : "#f0fdfa";
  const tealText = isDark ? "#5eead4" : "#0f766e";

  const indigoIcon = isDark ? "#818cf8" : "#4f46e5";
  const violetIcon = isDark ? "#a78bfa" : "#7c3aed";
  const amberIcon = isDark ? "#fbbf24" : "#d97706";
  const tealIcon = isDark ? "#2dd4bf" : "#0d9488";

  return (
    <Card style={styles.card} testID="series-test-card">
      {/* Type kicker */}
      <View style={styles.kickerRow}>
        <Star size={14} color={isDark ? "#a5b4fc" : "#4f46e5"} fill={isDark ? "#a5b4fc" : "#4f46e5"} />
        <Text style={[styles.kicker, { color: isDark ? "#a5b4fc" : "#4338ca" }]} numberOfLines={2}>
          {kicker}
        </Text>
      </View>

      {/* Title + tier badge (single line, long titles shrink) */}
      <View style={styles.titleRow}>
        <Text
          style={[styles.title, { fontSize: titleFontSize, color: colors.textPrimary }]}
          numberOfLines={1}
          ellipsizeMode="tail"
          adjustsFontSizeToFit
          minimumFontScale={0.75}
        >
          {test.title}
        </Text>
        {isFreeBadge ? (
          <View
            style={[
              styles.tierBadge,
              {
                backgroundColor: isDark ? "rgba(16,185,129,0.18)" : "#ecfdf5",
                borderColor: isDark ? "rgba(52,211,153,0.45)" : "#6ee7b7",
              },
            ]}
          >
            <Text style={[styles.tierBadgeText, { color: isDark ? "#6ee7b7" : "#047857" }]}>FREE</Text>
          </View>
        ) : (
          <View
            style={[
              styles.tierBadge,
              styles.tierBadgePro,
              {
                backgroundColor: isDark ? "rgba(245,158,11,0.15)" : "#fffbeb",
                borderColor: isDark ? "rgba(251,191,36,0.45)" : "#fbbf24",
              },
            ]}
          >
            <Lock size={11} color={isDark ? "#fcd34d" : "#b45309"} />
            <Text style={[styles.tierBadgeText, { color: isDark ? "#fcd34d" : "#b45309" }]}>PRO</Text>
          </View>
        )}
      </View>

      {/* Two short bullets */}
      <View style={styles.bullets}>
        {bullets.map((line, idx) => (
          <View key={idx} style={styles.bulletRow}>
            <View style={[styles.bulletDot, { backgroundColor: colors.textSecondary }]} />
            <Text style={[styles.bulletText, { color: colors.textSecondary }]}>{line}</Text>
          </View>
        ))}
      </View>

      {/* Coloured meta pills */}
      <View style={styles.pillWrap}>
        {questions !== null && (
          <View style={[styles.metaPill, { backgroundColor: pillSurface }]}>
            <PencilLine size={13} color={indigoIcon} />
            <Text style={[styles.metaPillText, { color: pillText }]}>{questions} Questions</Text>
          </View>
        )}
        {marks !== null && (
          <View style={[styles.metaPill, { backgroundColor: violetSurface }]}>
            <Target size={13} color={violetIcon} />
            <Text style={[styles.metaPillText, { color: violetText }]}>{marks} Marks</Text>
          </View>
        )}
        {duration !== null && (
          <View style={[styles.metaPill, { backgroundColor: amberSurface }]}>
            <Clock size={13} color={amberIcon} />
            <Text style={[styles.metaPillText, { color: amberText }]}>{duration} Mins</Text>
          </View>
        )}
        <View style={[styles.metaPill, { backgroundColor: tealSurface }]}>
          <Globe size={13} color={tealIcon} />
          <Text style={[styles.metaPillText, { color: tealText }]}>{languagesLabel}</Text>
        </View>
      </View>

      {/* Solutions + Ranking pills — always one row */}
      <View style={styles.featurePillRow}>
        {canViewSolutions ? (
          <TouchableOpacity
            style={[styles.featurePill, styles.featurePillEnabled, styles.featurePillHalf, { backgroundColor: colors.surfaceSecondary }]}
            onPress={() => onOpenSolutions(attemptId)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="View Solutions"
            hitSlop={{ top: 4, bottom: 4 }}
          >
            <CheckCircle2 size={14} color={isDark ? "#34d399" : "#059669"} />
            <Text
              style={[styles.featurePillText, { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              Solutions
            </Text>
          </TouchableOpacity>
        ) : (
          <View
            style={[styles.featurePill, styles.featurePillHalf, { backgroundColor: colors.surfaceSecondary }]}
            accessibilityLabel="Solutions (locked)"
          >
            <Lock size={13} color={colors.textMuted} />
            <Text
              style={[styles.featurePillText, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              Solutions
            </Text>
          </View>
        )}

        {canViewLeaderboard ? (
          <TouchableOpacity
            style={[styles.featurePill, styles.featurePillEnabled, styles.featurePillHalf, { backgroundColor: colors.surfaceSecondary }]}
            onPress={onOpenLeaderboard}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="View Ranking"
            hitSlop={{ top: 4, bottom: 4 }}
          >
            <BarChart2 size={14} color={isDark ? "#38bdf8" : "#0284c7"} />
            <Text
              style={[styles.featurePillText, { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              Ranking
            </Text>
          </TouchableOpacity>
        ) : (
          <View
            style={[styles.featurePill, styles.featurePillHalf, { backgroundColor: colors.surfaceSecondary }]}
            accessibilityLabel="Ranking (locked)"
          >
            <Lock size={13} color={colors.textMuted} />
            <Text
              style={[styles.featurePillText, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              Ranking
            </Text>
          </View>
        )}
      </View>

      {/* Attempt status banner if applicable */}
      {isSubmitted && (
        <View
          style={[
            styles.statusBanner,
            { backgroundColor: isDark ? "rgba(16,185,129,0.14)" : "rgba(16,185,129,0.1)" },
          ]}
        >
          <Text style={[styles.statusText, { color: isDark ? "#6ee7b7" : colors.success }]}>
            Score: {test.userStatus?.score ?? 0} / {test.userStatus?.totalMarks ?? test.totalMarks}
          </Text>
          <TouchableOpacity
            onPress={onRetake}
            style={styles.retakeButton}
            accessibilityRole="button"
            accessibilityLabel="Retake Test"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <RotateCcw size={12} color={colors.primary} />
            <Text style={[styles.retakeText, { color: colors.primary }]}>Retake</Text>
          </TouchableOpacity>
        </View>
      )}
      {isInProgress && (
        <View
          style={[
            styles.statusBanner,
            { backgroundColor: isDark ? "rgba(245,158,11,0.16)" : "rgba(245,158,11,0.1)" },
          ]}
        >
          <Text style={[styles.statusText, { color: isDark ? "#fcd34d" : colors.warning }]}>
            Attempt In Progress
          </Text>
        </View>
      )}

      {/* Bottom row: View Syllabus (left) + primary action (right) */}
      <View style={styles.bottomRow}>
        <TouchableOpacity
          style={[styles.syllabusButton, { borderColor: colors.border, backgroundColor: colors.surface }]}
          onPress={() => setSyllabusOpen((prev) => !prev)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityState={{ expanded: syllabusOpen }}
        >
          <BookOpen size={16} color={colors.textSecondary} />
          <Text
            style={[styles.syllabusButtonText, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            View Syllabus
          </Text>
          <ChevronDown
            size={16}
            color={colors.textSecondary}
            style={{ transform: [{ rotate: syllabusOpen ? "180deg" : "0deg" }] }}
          />
        </TouchableOpacity>

        <View style={styles.actionSlot}>
          {isLocked ? (
            <Button
              title={isIndividuallyPriced ? "Buy to unlock" : "Unlock with Pass"}
              variant="primary"
              size="sm"
              icon={<Lock size={13} color="#FFFFFF" />}
              onPress={onUnlock}
              testID="test-buy-unlock-btn"
              textStyle={styles.actionButtonText}
            />
          ) : isInProgress ? (
            <Button
              title="Resume Test"
              variant="primary"
              size="sm"
              icon={<Play size={13} color="#FFFFFF" fill="#FFFFFF" />}
              onPress={onResumeTest}
              textStyle={styles.actionButtonText}
            />
          ) : isSubmitted ? (
            <Button
              title="View Result"
              variant="primary"
              size="sm"
              icon={<FileText size={13} color="#FFFFFF" />}
              onPress={onViewResult}
              textStyle={styles.actionButtonText}
            />
          ) : (
            <Button
              title="Start Test"
              variant="primary"
              size="sm"
              icon={<Play size={13} color="#FFFFFF" fill="#FFFFFF" />}
              onPress={onStartTest}
              textStyle={styles.actionButtonText}
            />
          )}
        </View>
      </View>

      {/* Collapsible syllabus panel */}
      {syllabusOpen && (
        <View
          style={[
            styles.syllabusPanel,
            {
              backgroundColor: colors.surfaceSecondary,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.syllabusPanelHeader}>
            <View style={styles.syllabusPanelTitleRow}>
              <BookOpen size={15} color={colors.primary} />
              <Text style={[styles.syllabusPanelTitle, { color: colors.textPrimary }]}>SYLLABUS</Text>
            </View>
            {hasBothLanguages && (
              <View style={[styles.langToggle, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                <TouchableOpacity
                  onPress={() => setSyllabusLang("en")}
                  style={[
                    styles.langButton,
                    syllabusLang === "en" ? { backgroundColor: colors.primary } : null,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: syllabusLang === "en" }}
                >
                  <Text
                    style={[
                      styles.langButtonText,
                      { color: syllabusLang === "en" ? "#FFFFFF" : colors.textSecondary },
                    ]}
                  >
                    English
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setSyllabusLang("hi")}
                  style={[
                    styles.langButton,
                    syllabusLang === "hi" ? { backgroundColor: colors.primary } : null,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: syllabusLang === "hi" }}
                >
                  <Text
                    style={[
                      styles.langButtonText,
                      { color: syllabusLang === "hi" ? "#FFFFFF" : colors.textSecondary },
                    ]}
                  >
                    हिन्दी
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
          {displayedSyllabus ? (
            <Text style={[styles.syllabusText, { color: colors.textPrimary }]}>{displayedSyllabus}</Text>
          ) : (
            <Text style={[styles.syllabusEmptyText, { color: colors.textSecondary }]}>
              Syllabus details for this test will be shared soon.
            </Text>
          )}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    marginBottom: 12,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },
  title: {
    fontWeight: "800",
    lineHeight: 22,
    flex: 1,
    minWidth: 0,
  },
  tierBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
    marginTop: 1,
  },
  tierBadgePro: {
    paddingLeft: 7,
  },
  tierBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  bullets: {
    gap: 6,
    marginBottom: 12,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  bulletDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 7,
    opacity: 0.65,
  },
  bulletText: {
    fontSize: 12.5,
    lineHeight: 18,
    flex: 1,
  },
  pillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },
  featurePillRow: {
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: 8,
    marginBottom: 10,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  metaPillText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  featurePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 36,
  },
  featurePillHalf: {
    flex: 1,
    justifyContent: "center",
    minWidth: 0,
  },
  featurePillEnabled: {
    minHeight: 44,
  },
  featurePillText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  statusText: {
    fontSize: 12.5,
    fontWeight: "700",
    flex: 1,
  },
  retakeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  retakeText: {
    fontSize: 12,
    fontWeight: "800",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 2,
  },
  syllabusButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 11,
    flexShrink: 1,
  },
  syllabusButtonText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  actionSlot: {
    flexShrink: 0,
  },
  actionButtonText: {
    fontSize: 12.5,
  },
  syllabusPanel: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  syllabusPanelHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  syllabusPanelTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  syllabusPanelTitle: {
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  langToggle: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 8,
    padding: 2,
  },
  langButton: {
    paddingHorizontal: 10,
    minHeight: 32,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },
  langButtonText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  syllabusText: {
    fontSize: 14,
    lineHeight: 21,
  },
  syllabusEmptyText: {
    fontSize: 13,
    lineHeight: 19,
  },
});
