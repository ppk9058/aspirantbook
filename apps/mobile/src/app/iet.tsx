import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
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

interface EliminationOption {
  option: "a" | "b" | "c" | "d";
  option_text: string;
  eliminated: boolean;
  explanation: string;
}

interface EliminationResult {
  analysis: EliminationOption[];
  recommended_answer: "a" | "b" | "c" | "d" | null;
  confidence: "high" | "medium" | "low";
  overall_explanation: string;
}

const INSTALL_ID_KEY = "ab_iet_install_id";
const CLAIMED_RESULT_KEY = "ab_iet_claimed_result";
const CLAIMED_RESULT_TTL_MS = 5 * 60 * 1000;

async function readCachedClaimedResult(): Promise<EliminationResult | null> {
  try {
    const raw = await Storage.getItem(CLAIMED_RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { result?: EliminationResult; savedAt?: number };
    if (
      !parsed?.result ||
      !Array.isArray(parsed.result.analysis) ||
      typeof parsed.savedAt !== "number"
    ) {
      return null;
    }
    if (Date.now() - parsed.savedAt > CLAIMED_RESULT_TTL_MS) {
      await Storage.deleteItem(CLAIMED_RESULT_KEY);
      return null;
    }
    return parsed.result;
  } catch {
    return null;
  }
}

async function writeCachedClaimedResult(result: EliminationResult): Promise<void> {
  try {
    await Storage.setItem(CLAIMED_RESULT_KEY, JSON.stringify({ result, savedAt: Date.now() }));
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
  const [passRequired, setPassRequired] = useState(false);
  const [result, setResult] = useState<EliminationResult | null>(null);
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
      if (data?.claimed && data?.run?.result) {
        setGuestLocked(false);
        setResult(data.run.result);
        setTab("analysis");
        await writeCachedClaimedResult(data.run.result);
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
      const cached = await readCachedClaimedResult();
      if (!cancelled && cached) {
        setGuestLocked(false);
        setResult(cached);
        setTab("analysis");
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
          setTab("analysis");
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
        setTab("analysis");
        return;
      }

      if (data?.result) {
        setGuestLocked(false);
        setResult(data.result);
        setTab("analysis");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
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
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() =>
                router.push({ pathname: "/(auth)/login", params: { redirect: "/iet" } })
              }
            >
              <Text style={styles.primaryBtnText}>Log in to see your result</Text>
            </TouchableOpacity>
          </View>
        ) : result ? (
          <View style={styles.card}>
            <Text style={styles.recLabel}>Recommended Answer</Text>
            <Text style={styles.recValue}>
              {result.recommended_answer
                ? `Option (${result.recommended_answer.toUpperCase()})`
                : "Inconclusive"}{" "}
              · {result.confidence} confidence
            </Text>

            {result.analysis.map((item) => (
              <View
                key={item.option}
                style={[
                  styles.optionCard,
                  item.eliminated ? styles.eliminatedCard : styles.keptCard,
                ]}
              >
                <View style={styles.optionHeader}>
                  {item.eliminated ? (
                    <XCircle size={16} color="#e11d48" />
                  ) : (
                    <CheckCircle2 size={16} color="#16a34a" />
                  )}
                  <Text style={styles.optionTitle}>
                    ({item.option}) {item.option_text}
                  </Text>
                </View>
                <Text style={styles.optionExpl}>{item.explanation}</Text>
              </View>
            ))}

            <Text style={styles.summaryTitle}>Overall Summary</Text>
            <Text style={styles.summaryText}>{result.overall_explanation}</Text>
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
  backBtn: { marginRight: 12, padding: 4 },
  headerTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle: { fontSize: 17, fontWeight: "700", color: "#0f172a" },
  tabBar: {
    flexDirection: "row",
    margin: 12,
    backgroundColor: "#e2e8f0",
    borderRadius: 10,
    padding: 4,
  },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: "center" },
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
  },
  disabledBtn: { opacity: 0.6 },
  primaryBtnText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  passBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#d97706",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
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
  recLabel: { fontSize: 11, fontWeight: "600", color: "#64748b", textTransform: "uppercase" },
  recValue: { fontSize: 18, fontWeight: "700", color: "#0284c7" },
  optionCard: { borderRadius: 10, padding: 12, borderWidth: 1, gap: 4 },
  eliminatedCard: { backgroundColor: "#fff1f2", borderColor: "#fecdd3" },
  keptCard: { backgroundColor: "#f0fdf4", borderColor: "#bbf7d0" },
  optionHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  optionTitle: { flex: 1, fontSize: 13, fontWeight: "700", color: "#0f172a" },
  optionExpl: { fontSize: 12, color: "#334155", lineHeight: 18 },
  summaryTitle: { fontSize: 12, fontWeight: "700", color: "#64748b", textTransform: "uppercase" },
  summaryText: { fontSize: 13, color: "#0f172a", lineHeight: 19 },
  disclaimer: { fontSize: 11, color: "#64748b", fontStyle: "italic", marginTop: 4 },
});
