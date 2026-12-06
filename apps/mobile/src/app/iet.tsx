import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Crown,
  Lock,
  Sparkles,
  XCircle,
} from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import { Storage } from "../lib/storage";
import { resolveApiBaseUrl } from "../lib/api-url";
import { openWebUrl } from "../lib/web-links";

type OptionLetter = "a" | "b" | "c" | "d";
type Confidence = "high" | "medium" | "low";
type StatementLabel = "likely_false" | "uncertain" | "likely_true";

interface StatementHit {
  rule_id: string;
  rule_name: string;
  quoted_span: string;
  pdf_reasoning: string;
  why: string;
}

interface StatementAnalysis {
  index: number;
  text: string;
  pct_true: number;
  label: StatementLabel;
  unstable?: boolean;
  hits: StatementHit[];
}

interface OptionProb {
  option: OptionLetter;
  pct: number;
  is_recommended: boolean;
  is_low_prob: boolean;
  reason: string;
}

interface EliminationResult {
  question_type: string;
  polity_economy_warning: boolean;
  statements: StatementAnalysis[];
  options: OptionProb[];
  recommended_answer: OptionLetter;
  tied: boolean;
  too_close_to_call?: boolean;
  confidence: Confidence;
  conclusion: string;
  calculation_notes: string[];
  disclaimer: string;
}

interface CachedClaimedView {
  result: EliminationResult;
  question: string;
  options: string[];
}

const INSTALL_ID_KEY = "ab_iet_install_id";
const CLAIMED_RESULT_KEY = "ab_iet_claimed_result";
const PENDING_INPUT_KEY = "ab_iet_pending_input";
const CLAIMED_RESULT_TTL_MS = 5 * 60 * 1000;
const PENDING_INPUT_TTL_MS = 30 * 60 * 1000;

const OPTION_LETTERS: OptionLetter[] = ["a", "b", "c", "d"];

function isOptionLetter(value: unknown): value is OptionLetter {
  return typeof value === "string" && OPTION_LETTERS.includes(value as OptionLetter);
}

const DEFAULT_DISCLAIMER =
  "Estimated from IET heuristics; the PDF itself reports 60-70% reliability; not a guaranteed answer.";

function roundTo100(weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const scaled = weights.map((w) => (w / sum) * 100);
  const floors = scaled.map((v) => Math.floor(v));
  const rem = 100 - floors.reduce((a, b) => a + b, 0);
  const order = scaled
    .map((v, idx) => ({ idx, frac: v - floors[idx] }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx);
  for (let i = 0; i < rem; i += 1) {
    floors[order[i % order.length].idx] += 1;
  }
  return floors;
}

/**
 * Accept both the v2 probability result and legacy `per_option` / `analysis`
 * shapes that may still be stored for older runs.
 */
function normalizeResult(raw: unknown): EliminationResult | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, any>;

  const confidence: Confidence =
    data.confidence === "high" || data.confidence === "medium" || data.confidence === "low"
      ? data.confidence
      : "low";

  // V2 shape
  if (Array.isArray(data.options) && data.options.length === 4 && isOptionLetter(data.recommended_answer)) {
    const rec = data.recommended_answer as OptionLetter;
    const byOpt = new Map<OptionLetter, OptionProb>();
    for (const item of data.options) {
      if (!isOptionLetter(item?.option)) continue;
      const pct = typeof item.pct === "number" ? Math.round(item.pct) : 25;
      byOpt.set(item.option, {
        option: item.option,
        pct,
        is_recommended: item.option === rec,
        is_low_prob: pct <= 15,
        reason: typeof item.reason === "string" ? item.reason : "",
      });
    }
    if (byOpt.size !== 4) return null;
    const options = OPTION_LETTERS.map((l) => byOpt.get(l)!);

    const statements: StatementAnalysis[] = Array.isArray(data.statements)
      ? data.statements.map((s: any, idx: number) => ({
          index: typeof s?.index === "number" ? s.index : idx + 1,
          text: typeof s?.text === "string" ? s.text : "",
          pct_true: typeof s?.pct_true === "number" ? s.pct_true : 50,
          label:
            s?.label === "likely_false" || s?.label === "likely_true" || s?.label === "uncertain"
              ? s.label
              : "uncertain",
          unstable: Boolean(s?.unstable),
          hits: Array.isArray(s?.hits)
            ? s.hits.map((h: any) => ({
                rule_id: typeof h?.rule_id === "string" ? h.rule_id : "IET",
                rule_name: typeof h?.rule_name === "string" ? h.rule_name : "IET Rule",
                quoted_span: typeof h?.quoted_span === "string" ? h.quoted_span : "",
                pdf_reasoning: typeof h?.pdf_reasoning === "string" ? h.pdf_reasoning : "",
                why: typeof h?.why === "string" ? h.why : "",
              }))
            : [],
        }))
      : [];

    const sortedOpts = [...options].sort((a, b) => b.pct - a.pct);
    const margin = (sortedOpts[0]?.pct ?? 0) - (sortedOpts[1]?.pct ?? 0);

    return {
      question_type: typeof data.question_type === "string" ? data.question_type : "standard",
      polity_economy_warning: Boolean(data.polity_economy_warning),
      statements,
      options,
      recommended_answer: rec,
      tied: Boolean(data.tied),
      too_close_to_call: typeof data.too_close_to_call === "boolean" ? data.too_close_to_call : margin < 5,
      confidence,
      conclusion:
        typeof data.conclusion === "string" && data.conclusion.trim()
          ? data.conclusion
          : `Best IET pick is (${rec.toUpperCase()}).`,
      calculation_notes: Array.isArray(data.calculation_notes)
        ? data.calculation_notes.filter((n: unknown): n is string => typeof n === "string")
        : [],
      disclaimer:
        typeof data.disclaimer === "string" && data.disclaimer.trim()
          ? data.disclaimer
          : DEFAULT_DISCLAIMER,
    };
  }

  // Legacy shape (`per_option` or `analysis`)
  let legacyItems: Array<{ option: OptionLetter; eliminated: boolean; reason: string }> = [];
  if (Array.isArray(data.per_option)) {
    legacyItems = data.per_option
      .filter((item: any) => isOptionLetter(item?.option))
      .map((item: any) => ({
        option: item.option as OptionLetter,
        eliminated: item.status === "eliminated",
        reason: typeof item.reason === "string" ? item.reason : "",
      }));
  } else if (Array.isArray(data.analysis)) {
    legacyItems = data.analysis
      .filter((item: any) => isOptionLetter(item?.option))
      .map((item: any) => ({
        option: item.option as OptionLetter,
        eliminated: item.eliminated === true,
        reason: typeof item.explanation === "string" ? item.explanation : "",
      }));
  }

  if (legacyItems.length !== 4) return null;
  legacyItems.sort((a, b) => OPTION_LETTERS.indexOf(a.option) - OPTION_LETTERS.indexOf(b.option));
  const rawRec = isOptionLetter(data.recommended_answer) ? data.recommended_answer : null;
  const weights = legacyItems.map((i) => (rawRec && i.option === rawRec ? 0.55 : i.eliminated ? 0.1 : 0.35));
  const pcts = roundTo100(weights);
  const rec = rawRec ?? legacyItems[pcts.indexOf(Math.max(...pcts))].option;

  return {
    question_type: "standard",
    polity_economy_warning: false,
    statements: [],
    options: legacyItems.map((i, idx) => ({
      option: i.option,
      pct: pcts[idx],
      is_recommended: i.option === rec,
      is_low_prob: pcts[idx] <= 15,
      reason: i.reason || (i.eliminated ? "Eliminated in legacy run." : "Kept in legacy run."),
    })),
    recommended_answer: rec,
    tied: false,
    confidence,
    conclusion:
      typeof data.framing_note === "string" && data.framing_note.trim()
        ? data.framing_note
        : `Legacy IET run: Option (${rec.toUpperCase()}) was the top pick.`,
    calculation_notes: ["Legacy run normalized from stored kept/eliminated statuses."],
    disclaimer: DEFAULT_DISCLAIMER,
  };
}

function renderHighlightedSegments(text: string, spans: string[]) {
  const clean = Array.from(new Set(spans.map((s) => s.trim()).filter(Boolean)));
  if (clean.length === 0) return text;
  const ranges: Array<{ start: number; end: number }> = [];
  for (const span of clean) {
    let idx = text.indexOf(span);
    while (idx !== -1) {
      const end = idx + span.length;
      if (!ranges.some((r) => idx < r.end && end > r.start)) {
        ranges.push({ start: idx, end });
      }
      idx = text.indexOf(span, end);
    }
  }
  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a.start - b.start);
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach((r, i) => {
    if (r.start > cursor) parts.push(text.slice(cursor, r.start));
    parts.push(
      <Text key={`${r.start}-${i}`} style={styles.highlightMark}>
        {text.slice(r.start, r.end)}
      </Text>
    );
    cursor = r.end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

async function readCachedClaimedView(): Promise<CachedClaimedView | null> {
  try {
    const raw = await Storage.getItem(CLAIMED_RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      result?: unknown;
      question?: unknown;
      options?: unknown;
      savedAt?: number;
    };
    const result = normalizeResult(parsed?.result);
    if (!result || typeof parsed?.savedAt !== "number") {
      return null;
    }
    if (Date.now() - parsed.savedAt > CLAIMED_RESULT_TTL_MS) {
      await Storage.deleteItem(CLAIMED_RESULT_KEY);
      return null;
    }
    return {
      result,
      question: typeof parsed.question === "string" ? parsed.question : "",
      options: Array.isArray(parsed.options) ? (parsed.options as string[]) : [],
    };
  } catch {
    return null;
  }
}

async function writeCachedClaimedView(view: CachedClaimedView): Promise<void> {
  try {
    await Storage.setItem(
      CLAIMED_RESULT_KEY,
      JSON.stringify({ ...view, savedAt: Date.now() })
    );
  } catch {
    // Non-fatal: the result is still shown from component state.
  }
}

async function clearCachedClaimedResult(): Promise<void> {
  try {
    await Storage.deleteItem(CLAIMED_RESULT_KEY);
  } catch {
    // Non-fatal.
  }
}

async function writePendingInput(text: string): Promise<void> {
  if (!text.trim()) return;
  try {
    await Storage.setItem(
      PENDING_INPUT_KEY,
      JSON.stringify({ text, savedAt: Date.now() })
    );
  } catch {
    // Non-fatal.
  }
}

async function readPendingInput(): Promise<string | null> {
  try {
    const raw = await Storage.getItem(PENDING_INPUT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { text?: unknown; savedAt?: unknown };
    if (typeof parsed?.savedAt !== "number" || Date.now() - parsed.savedAt > PENDING_INPUT_TTL_MS) {
      await Storage.deleteItem(PENDING_INPUT_KEY);
      return null;
    }
    return typeof parsed.text === "string" && parsed.text.trim() ? parsed.text : null;
  } catch {
    return null;
  }
}

async function clearPendingInput(): Promise<void> {
  try {
    await Storage.deleteItem(PENDING_INPUT_KEY);
  } catch {
    // Non-fatal.
  }
}

async function getOrCreateInstallId(): Promise<string> {
  try {
    const existing = await SecureStore.getItemAsync(INSTALL_ID_KEY);
    if (existing && existing.length >= 8) return existing;
    const created = `mob_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    await SecureStore.setItemAsync(INSTALL_ID_KEY, created);
    return created;
  } catch {
    return `mob_${Date.now().toString(36)}_fallback`;
  }
}

export default function IetScreen() {
  const router = useRouter();
  const { isAuthenticated, hasActivePass } = useAuth();

  const [tab, setTab] = useState<"input" | "analysis">("input");
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [guestLocked, setGuestLocked] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [passRequired, setPassRequired] = useState(false);
  const [result, setResult] = useState<EliminationResult | null>(null);
  const [activeQuestion, setActiveQuestion] = useState("");
  const [activeOptions, setActiveOptions] = useState<string[]>([]);
  const [showCalc, setShowCalc] = useState(false);
  const autoClaimStartedRef = useRef(false);

  const buildHeaders = useCallback(async (withAuth: boolean) => {
    const installId = await getOrCreateInstallId();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-iet-install-id": installId,
    };
    if (withAuth) {
      const token = await Storage.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
    return headers;
  }, []);

  const claimGuestResult = useCallback(async () => {
    if (!isAuthenticated) return;
    const baseUrl = resolveApiBaseUrl().baseUrl;
    if (!baseUrl) return;
    try {
      const headers = await buildHeaders(true);
      const res = await fetch(`${baseUrl}/api/iet/claim`, {
        method: "POST",
        headers,
      });
      if (!res.ok) return;
      const data = await res.json();
      const normalized = normalizeResult(data?.run?.result);
      if (data?.claimed && normalized) {
        const question = typeof data.run.question === "string" ? data.run.question : "";
        const options = Array.isArray(data.run.options) ? (data.run.options as string[]) : [];
        setGuestLocked(false);
        setShowGuestModal(false);
        setResult(normalized);
        setActiveQuestion(question);
        setActiveOptions(options);
        if (question) setInputText((current) => current || question);
        setTab("analysis");
        await writeCachedClaimedView({ result: normalized, question, options });
        await clearPendingInput();
      }
    } catch {
      // Non-fatal
    }
  }, [isAuthenticated, buildHeaders]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      // A fresh mount after a login redirect loses component state and the
      // server claim is one-shot, so restore the cached claimed result first.
      const cached = await readCachedClaimedView();
      if (!cancelled && cached) {
        setGuestLocked(false);
        setShowGuestModal(false);
        setResult(cached.result);
        setActiveQuestion(cached.question);
        setActiveOptions(cached.options);
        if (cached.question) setInputText((current) => current || cached.question);
        setTab("analysis");
      }

      // P5: restore the pasted text after the login redirect.
      const pendingInput = await readPendingInput();
      if (!cancelled && pendingInput) {
        setInputText((current) => current || pendingInput);
      }

      if (!isAuthenticated || autoClaimStartedRef.current) return;
      autoClaimStartedRef.current = true;
      await claimGuestResult();
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, claimGuestResult]);

  const handleAnalyze = async () => {
    if (loading) return;
    if (!inputText.trim()) {
      setErrorMsg("Please paste a UPSC Prelims MCQ with 4 options (a, b, c, d).");
      return;
    }

    const baseUrl = resolveApiBaseUrl().baseUrl;
    if (!baseUrl) {
      setErrorMsg("API base URL is not configured.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setPassRequired(false);
    void clearCachedClaimedResult();

    try {
      const headers = await buildHeaders(isAuthenticated);
      const res = await fetch(`${baseUrl}/api/iet/eliminate`, {
        method: "POST",
        headers,
        body: JSON.stringify({ text: inputText.trim() }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data?.code === "GUEST_LIMIT_REACHED" || data?.loginRequired) {
          setGuestLocked(true);
          setActiveQuestion(inputText.trim());
          setShowGuestModal(true);
          setTab("analysis");
          await writePendingInput(inputText);
          setErrorMsg(data.error || "Log in to see your result.");
          return;
        }
        if (data?.code === "FREE_QUOTA_EXCEEDED" || data?.passRequired) {
          setPassRequired(true);
          setErrorMsg(data.error || "Free limit reached. Get AspirantBook Pass to continue.");
          return;
        }
        setErrorMsg(data?.error || "Unable to analyze this question right now.");
        return;
      }

      if (data?.locked) {
        setResult(null);
        setGuestLocked(true);
        setActiveQuestion(inputText.trim());
        setShowGuestModal(true);
        setTab("analysis");
        await writePendingInput(inputText);
        return;
      }

      const normalized = normalizeResult(data?.result);
      if (normalized) {
        setGuestLocked(false);
        setShowGuestModal(false);
        setResult(normalized);
        setActiveQuestion(typeof data.question === "string" ? data.question : inputText.trim());
        setActiveOptions(Array.isArray(data.options) ? (data.options as string[]) : []);
        setTab("analysis");
        await clearPendingInput();
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const goToLogin = () => {
    setShowGuestModal(false);
    router.push({ pathname: "/(auth)/login", params: { redirect: "/iet" } });
  };

  const optionText = (letter: OptionLetter) => {
    const index = OPTION_LETTERS.indexOf(letter);
    return activeOptions[index] ?? "";
  };

  const confidenceColor = (confidence: Confidence) => {
    if (confidence === "high") return "#16a34a";
    if (confidence === "medium") return "#d97706";
    return "#e11d48";
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color="#0f172a" />
        </TouchableOpacity>
        <View style={styles.headerTitleRow}>
          <Sparkles size={18} color="#0284c7" />
          <Text style={styles.headerTitle}>Elimination Techniques</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "input" && styles.tabBtnActive]}
          onPress={() => setTab("input")}
        >
          <Text style={[styles.tabText, tab === "input" && styles.tabTextActive]}>Input</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "analysis" && styles.tabBtnActive]}
          onPress={() => setTab("analysis")}
        >
          <Text style={[styles.tabText, tab === "analysis" && styles.tabTextActive]}>
            Analysis
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {tab === "input" ? (
          <View style={styles.card}>
            <Text style={styles.label}>Paste UPSC Prelims MCQ</Text>
            <TextInput
              style={styles.textArea}
              multiline
              numberOfLines={8}
              value={inputText}
              onChangeText={setInputText}
              placeholder={"Question...\n(a) Option A\n(b) Option B\n(c) Option C\n(d) Option D"}
              placeholderTextColor="#94a3b8"
              maxLength={4000}
              textAlignVertical="top"
            />

            {errorMsg && (
              <View style={styles.errorBox}>
                <AlertCircle size={16} color="#dc2626" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {passRequired && !hasActivePass && (
              <TouchableOpacity
                style={styles.passBtn}
                onPress={() => void openWebUrl("/pricing", "iet_quota")}
              >
                <Crown size={16} color="#ffffff" />
                <Text style={styles.passBtnText}>Get Pass</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.primaryBtn, loading && styles.disabledBtn]}
              onPress={() => void handleAnalyze()}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <Sparkles size={16} color="#ffffff" />
                  <Text style={styles.primaryBtnText}>Eliminate Options</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : guestLocked && !isAuthenticated ? (
          <View style={styles.centerCard}>
            <Lock size={32} color="#0284c7" />
            <Text style={styles.lockTitle}>Log in to see your result</Text>
            <Text style={styles.lockSub}>
              Your MCQ analysis is saved. Sign in to unlock the option-by-option breakdown.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={goToLogin}>
              <Text style={styles.primaryBtnText}>Log in to see your result</Text>
            </TouchableOpacity>
          </View>
        ) : result ? (
          <View style={styles.card}>
            {/* Question text (restored after claim) */}
            <View style={styles.questionBox}>
              <Text style={styles.sectionLabel}>Question</Text>
              <Text style={styles.questionText}>{activeQuestion}</Text>
            </View>

            {/* Header strip */}
            {(() => {
              const recOpt = result.options.find((o) => o.option === result.recommended_answer);
              const recPct = recOpt?.pct ?? 0;
              return (
                <View style={styles.headerStrip}>
                  <View style={styles.headerStripLeft}>
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>{result.question_type.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.recValue}>
                      Best IET pick: ({result.recommended_answer.toUpperCase()}) {recPct}%
                      {result.tied ? " (tied)" : ""}
                    </Text>
                    {result.too_close_to_call ? (
                      <View style={styles.tooCloseBadge}>
                        <Text style={styles.tooCloseText}>Too close to call</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.confidence, { color: confidenceColor(result.confidence) }]}>
                    {result.confidence} confidence
                  </Text>
                </View>
              );
            })()}

            {result.polity_economy_warning && (
              <View style={styles.warningBox}>
                <AlertCircle size={16} color="#d97706" />
                <Text style={styles.warningText}>
                  The IET PDF advises against relying on elimination tricks for Polity &amp; Economy.
                  Probabilities are dampened toward 50%.
                </Text>
              </View>
            )}

            {/* Statement cards */}
            {result.statements.length > 0 && (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionLabel}>Statement Analysis</Text>
                {result.statements.map((stmt) => {
                  const spans = stmt.hits.map((h) => h.quoted_span);
                  return (
                    <View key={stmt.index} style={styles.statementCard}>
                      <View style={styles.statementHeader}>
                        <View style={styles.statementIndexRow}>
                          <Text style={styles.statementIndex}>Statement {stmt.index}</Text>
                          {stmt.unstable ? (
                            <View style={styles.tooCloseBadge}>
                              <Text style={styles.tooCloseText}>Unstable</Text>
                            </View>
                          ) : null}
                        </View>
                        <View style={styles.verdictRow}>
                          {stmt.label === "likely_false" ? (
                            <>
                              <XCircle size={14} color="#e11d48" />
                              <Text style={[styles.verdictText, { color: "#be123c" }]}>
                                Likely false · {100 - stmt.pct_true}% false
                              </Text>
                            </>
                          ) : stmt.label === "likely_true" ? (
                            <>
                              <CheckCircle2 size={14} color="#16a34a" />
                              <Text style={[styles.verdictText, { color: "#15803d" }]}>
                                Likely true · {stmt.pct_true}% true
                              </Text>
                            </>
                          ) : (
                            <>
                              <AlertCircle size={14} color="#d97706" />
                              <Text style={[styles.verdictText, { color: "#b45309" }]}>
                                Uncertain · {stmt.pct_true}%
                              </Text>
                            </>
                          )}
                        </View>
                      </View>
                      <View style={styles.quoteBlock}>
                        <Text style={styles.quoteText}>
                          {renderHighlightedSegments(stmt.text, spans)}
                        </Text>
                      </View>
                      {stmt.hits.length === 0 ? (
                        <Text style={styles.noRuleText}>No IET rule applies</Text>
                      ) : (
                        stmt.hits.map((h, idx) => (
                          <View key={`${h.rule_id}-${idx}`} style={styles.hitBlock}>
                            <View style={styles.chip}>
                              <Text style={styles.chipText}>
                                {h.rule_id} · {h.rule_name}
                              </Text>
                            </View>
                            <Text style={styles.pdfReasonText}>{h.pdf_reasoning}</Text>
                            <Text style={styles.whyText}>{h.why}</Text>
                          </View>
                        ))
                      )}
                    </View>
                  );
                })}
              </View>
            )}

            {/* Options list with % bars */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionLabel}>Option Probabilities</Text>
              {result.options.map((opt) => (
                <View
                  key={opt.option}
                  style={[
                    styles.optionCard,
                    opt.is_recommended
                      ? styles.keptCard
                      : opt.is_low_prob
                        ? styles.eliminatedCard
                        : styles.neutralCard,
                  ]}
                >
                  <View style={styles.optionHeader}>
                    {opt.is_low_prob ? (
                      <XCircle size={16} color="#e11d48" />
                    ) : opt.is_recommended ? (
                      <CheckCircle2 size={16} color="#16a34a" />
                    ) : (
                      <Circle size={16} color="#64748b" />
                    )}
                    <Text style={styles.optionTitle}>
                      ({opt.option}) {optionText(opt.option)}
                    </Text>
                    <Text style={styles.optionPct}>{opt.pct}%</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${opt.pct}%`,
                          backgroundColor: opt.is_recommended
                            ? "#16a34a"
                            : opt.is_low_prob
                              ? "#e11d48"
                              : "#0284c7",
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.optionExpl}>{opt.reason}</Text>
                </View>
              ))}
            </View>

            {/* Conclusion block */}
            <View style={styles.conclusionBox}>
              <Text style={styles.conclusionLabel}>Conclusion</Text>
              <Text style={styles.summaryText}>{result.conclusion}</Text>
            </View>

            {/* Collapsible calculation notes */}
            {result.calculation_notes.length > 0 && (
              <View style={styles.calcBox}>
                <TouchableOpacity
                  style={styles.calcToggle}
                  onPress={() => setShowCalc((prev) => !prev)}
                >
                  <Text style={styles.calcToggleText}>How were these % calculated?</Text>
                  {showCalc ? (
                    <ChevronUp size={16} color="#64748b" />
                  ) : (
                    <ChevronDown size={16} color="#64748b" />
                  )}
                </TouchableOpacity>
                {showCalc && (
                  <View style={styles.calcNotes}>
                    {result.calculation_notes.map((note, idx) => (
                      <Text key={idx} style={styles.calcNoteItem}>
                        • {note}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            )}

            <Text style={styles.disclaimer}>{result.disclaimer}</Text>
            <Text style={styles.disclaimer}>Your question is processed by third-party AI services.</Text>
          </View>
        ) : (
          <View style={styles.centerCard}>
            <Text style={styles.lockSub}>
              Paste a 4-option UPSC Prelims MCQ in the Input tab to analyze.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* P6: guest result modal (Expo equivalent of the web dialog). Keeping the
          in-tab locked card as well, matching the web behaviour. */}
      <Modal
        visible={showGuestModal && !isAuthenticated}
        transparent
        animationType="fade"
        onRequestClose={() => setShowGuestModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard} accessibilityViewIsModal>
            <Lock size={32} color="#0284c7" />
            <Text style={styles.lockTitle}>Log in to see your result</Text>
            <Text style={styles.lockSub}>
              Your MCQ has been analyzed and saved. Sign in to unlock the option-by-option
              breakdown.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => setShowGuestModal(false)}
              >
                <Text style={styles.secondaryBtnText}>Not now</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.primaryBtn} onPress={goToLogin}>
                <Text style={styles.primaryBtnText}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    backgroundColor: "#ffffff",
  },
  backBtn: { marginRight: 12, padding: 8, minWidth: 44, minHeight: 44 },
  headerTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle: { fontSize: 17, fontWeight: "700", color: "#0f172a" },
  tabBar: {
    flexDirection: "row",
    margin: 12,
    backgroundColor: "#e2e8f0",
    borderRadius: 10,
    padding: 4,
  },
  tabBtn: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  tabBtnActive: { backgroundColor: "#ffffff" },
  tabText: { fontSize: 13, fontWeight: "600", color: "#64748b" },
  tabTextActive: { color: "#0f172a" },
  scrollContent: { padding: 12, paddingBottom: 32 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 12,
  },
  centerCard: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    gap: 12,
  },
  label: { fontSize: 14, fontWeight: "600", color: "#0f172a" },
  textArea: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    padding: 12,
    minHeight: 160,
    fontSize: 14,
    color: "#0f172a",
    backgroundColor: "#f8fafc",
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#0284c7",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44,
    flex: 1,
  },
  disabledBtn: { opacity: 0.6 },
  primaryBtnText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44,
    flex: 1,
  },
  secondaryBtnText: { color: "#0f172a", fontSize: 14, fontWeight: "700" },
  passBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#d97706",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    minHeight: 44,
  },
  passBtnText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fef2f2",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  errorText: { flex: 1, fontSize: 12, color: "#dc2626" },
  lockTitle: { fontSize: 17, fontWeight: "700", color: "#0f172a", textAlign: "center" },
  lockSub: { fontSize: 13, color: "#64748b", textAlign: "center" },
  questionBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
  },
  questionText: { fontSize: 13, color: "#0f172a", lineHeight: 19 },
  recLabel: { fontSize: 11, fontWeight: "600", color: "#64748b", textTransform: "uppercase" },
  recValue: { fontSize: 16, fontWeight: "700", color: "#0284c7", lineHeight: 22 },
  confidence: { fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  chip: {
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipText: { fontSize: 11, color: "#0f172a", fontWeight: "600" },
  optionCard: { borderRadius: 10, padding: 12, borderWidth: 1, gap: 6 },
  eliminatedCard: { backgroundColor: "#fff1f2", borderColor: "#fecdd3" },
  keptCard: { backgroundColor: "#f0fdf4", borderColor: "#bbf7d0" },
  neutralCard: { backgroundColor: "#f8fafc", borderColor: "#e2e8f0" },
  optionHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  optionTitle: { flex: 1, fontSize: 13, fontWeight: "700", color: "#0f172a" },
  optionPct: { fontSize: 12, fontWeight: "700", color: "#0f172a" },
  barTrack: { height: 6, borderRadius: 999, backgroundColor: "#e2e8f0", overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 999 },
  optionExpl: { fontSize: 12, color: "#334155", lineHeight: 18 },
  headerStrip: { gap: 4, borderBottomWidth: 1, borderBottomColor: "#e2e8f0", paddingBottom: 10 },
  headerStripLeft: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  typeBadge: {
    backgroundColor: "#f1f5f9",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  typeBadgeText: { fontSize: 10, fontWeight: "700", color: "#475569" },
  warningBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#fffbeb",
    borderWidth: 1,
    borderColor: "#fde68a",
    borderRadius: 10,
    padding: 10,
  },
  warningText: { flex: 1, fontSize: 12, color: "#92400e", lineHeight: 17 },
  sectionBlock: { gap: 8 },
  statementCard: {
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 10,
    gap: 6,
  },
  statementHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 },
  statementIndexRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  statementIndex: { fontSize: 12, fontWeight: "700", color: "#475569" },
  tooCloseBadge: {
    backgroundColor: "#fef3c7",
    borderColor: "#fcd34d",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tooCloseText: { fontSize: 10, fontWeight: "700", color: "#92400e" },
  verdictRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  verdictText: { fontSize: 11, fontWeight: "700" },
  quoteBlock: {
    borderLeftWidth: 3,
    borderLeftColor: "#0284c7",
    backgroundColor: "#ffffff",
    paddingLeft: 8,
    paddingVertical: 6,
    borderRadius: 4,
  },
  quoteText: { fontSize: 13, color: "#0f172a", lineHeight: 19 },
  highlightMark: { backgroundColor: "#fde68a", color: "#0f172a" },
  noRuleText: { fontSize: 12, color: "#64748b" },
  hitBlock: { gap: 3, marginTop: 2 },
  pdfReasonText: { fontSize: 11, color: "#64748b", lineHeight: 16 },
  whyText: { fontSize: 12, color: "#0f172a", fontWeight: "500", lineHeight: 17 },
  conclusionBox: {
    backgroundColor: "#f0f9ff",
    borderWidth: 1,
    borderColor: "#bae6fd",
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  conclusionLabel: { fontSize: 11, fontWeight: "700", color: "#0284c7", textTransform: "uppercase" },
  calcBox: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    paddingHorizontal: 10,
  },
  calcToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
  },
  calcToggleText: { fontSize: 12, fontWeight: "600", color: "#475569" },
  calcNotes: { paddingBottom: 10, gap: 4 },
  calcNoteItem: { fontSize: 11, color: "#475569", lineHeight: 16 },
  optionStatus: {
    alignSelf: "flex-start",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  optionStatusEliminated: { backgroundColor: "#ffe4e6", color: "#be123c" },
  optionStatusKept: { backgroundColor: "#dcfce7", color: "#15803d" },
  summaryText: { fontSize: 13, color: "#0f172a", lineHeight: 19 },
  disclaimer: { fontSize: 11, color: "#64748b", fontStyle: "italic", marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    gap: 10,
    alignItems: "center",
  },
  modalActions: { flexDirection: "row", gap: 8, marginTop: 6, alignSelf: "stretch" },
});
