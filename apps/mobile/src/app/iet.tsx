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
type OptionStatus = "kept" | "eliminated";
type Confidence = "high" | "medium" | "low";

interface PerOption {
  option: OptionLetter;
  status: OptionStatus;
  reason: string;
  rule_id: string | null;
}

interface EliminationResult {
  principle_used: string[];
  framing_note: string;
  per_option: PerOption[];
  surviving_options: OptionLetter[];
  recommended_answer: OptionLetter | null;
  confidence: Confidence;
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

/**
 * Accept both the new compact result and the legacy `analysis` shape that may
 * still be stored for older runs.
 */
function normalizeResult(raw: unknown): EliminationResult | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, any>;

  let perOption: PerOption[] = [];
  if (Array.isArray(data.per_option)) {
    perOption = data.per_option
      .filter((item: any) => isOptionLetter(item?.option))
      .map((item: any) => ({
        option: item.option as OptionLetter,
        status: item.status === "eliminated" ? "eliminated" : "kept",
        reason: typeof item.reason === "string" ? item.reason : "",
        rule_id: typeof item.rule_id === "string" && item.rule_id.trim() ? item.rule_id : null,
      }));
  } else if (Array.isArray(data.analysis)) {
    perOption = data.analysis
      .filter((item: any) => isOptionLetter(item?.option))
      .map((item: any) => ({
        option: item.option as OptionLetter,
        status: item.eliminated === true ? "eliminated" : "kept",
        reason: typeof item.explanation === "string" ? item.explanation : "",
        rule_id: null,
      }));
  }

  if (perOption.length !== 4) return null;
  perOption.sort((a, b) => OPTION_LETTERS.indexOf(a.option) - OPTION_LETTERS.indexOf(b.option));

  const surviving = perOption
    .filter((item) => item.status === "kept")
    .map((item) => item.option);

  let confidence: Confidence =
    data.confidence === "high" || data.confidence === "medium" || data.confidence === "low"
      ? data.confidence
      : "low";
  let recommended: OptionLetter | null =
    isOptionLetter(data.recommended_answer) ? data.recommended_answer : null;

  if (surviving.length === 1) {
    recommended = surviving[0];
  } else {
    recommended = null;
    if (confidence === "high") confidence = "medium";
    if (surviving.length === 0) confidence = "low";
  }

  return {
    principle_used: Array.isArray(data.principle_used)
      ? data.principle_used.filter((item: unknown) => typeof item === "string")
      : [],
    framing_note:
      typeof data.framing_note === "string"
        ? data.framing_note
        : typeof data.overall_explanation === "string"
          ? data.overall_explanation
          : "",
    per_option: perOption,
    surviving_options: surviving,
    recommended_answer: recommended,
    confidence,
  };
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

            {result.surviving_options.length >= 2 ? (
              <View>
                <Text style={styles.recLabel}>Options remaining</Text>
                <Text style={styles.recValue}>
                  These options remain; IET cannot separate them (
                  {result.surviving_options.map((letter) => letter.toUpperCase()).join(", ")})
                </Text>
              </View>
            ) : result.recommended_answer ? (
              <Text style={styles.recValue}>
                Recommended: Option ({result.recommended_answer.toUpperCase()})
              </Text>
            ) : result.surviving_options.length === 1 ? (
              <Text style={styles.recValue}>
                Option ({result.surviving_options[0].toUpperCase()}) is the only survivor
              </Text>
            ) : (
              <Text style={styles.recValue}>No option survived IET screening</Text>
            )}

            <Text style={[styles.confidence, { color: confidenceColor(result.confidence) }]}>
              {result.confidence} confidence
            </Text>

            {result.principle_used.length > 0 && (
              <View>
                <Text style={styles.sectionLabel}>Principle used</Text>
                <View style={styles.chipRow}>
                  {result.principle_used.map((principle) => (
                    <View key={principle} style={styles.chip}>
                      <Text style={styles.chipText}>{principle}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {result.framing_note ? (
              <View>
                <Text style={styles.sectionLabel}>Framing</Text>
                <Text style={styles.summaryText}>{result.framing_note}</Text>
              </View>
            ) : null}

            {result.per_option.map((item) => (
              <View
                key={item.option}
                style={[
                  styles.optionCard,
                  item.status === "eliminated" ? styles.eliminatedCard : styles.keptCard,
                ]}
              >
                <View style={styles.optionHeader}>
                  {item.status === "eliminated" ? (
                    <XCircle size={16} color="#e11d48" />
                  ) : (
                    <CheckCircle2 size={16} color="#16a34a" />
                  )}
                  <Text style={styles.optionTitle}>
                    ({item.option}) {optionText(item.option)}
                  </Text>
                </View>
                <Text style={styles.optionExpl}>
                  {item.reason}
                  {item.rule_id ? ` [${item.rule_id}]` : ""}
                </Text>
                <Text
                  style={[
                    styles.optionStatus,
                    item.status === "eliminated"
                      ? styles.optionStatusEliminated
                      : styles.optionStatusKept,
                  ]}
                >
                  {item.status === "eliminated" ? "Eliminated" : "Kept"}
                </Text>
              </View>
            ))}

            <Text style={styles.disclaimer}>AI-assisted guidance, not a guaranteed answer.</Text>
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
  optionCard: { borderRadius: 10, padding: 12, borderWidth: 1, gap: 4 },
  eliminatedCard: { backgroundColor: "#fff1f2", borderColor: "#fecdd3" },
  keptCard: { backgroundColor: "#f0fdf4", borderColor: "#bbf7d0" },
  optionHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  optionTitle: { flex: 1, fontSize: 13, fontWeight: "700", color: "#0f172a" },
  optionExpl: { fontSize: 12, color: "#334155", lineHeight: 18 },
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
