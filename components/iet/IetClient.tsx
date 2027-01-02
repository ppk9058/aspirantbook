"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Circle,
  Crown,
  ExternalLink,
  History,
  Loader2,
  Lock,
  LogIn,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";
import { useLoginGate } from "@/components/auth/LoginGate";
import { usePassStatus } from "@/lib/auth/usePassStatus";
import { trackGaEvent } from "@/lib/analytics";
import { usePassPurchaseModal } from "@/lib/payments/usePassPurchaseModal";
import { useSamePageBuyNow } from "@/lib/payments/useSamePageBuyNow";
import { isIndividuallyPriced } from "@/lib/pricing/is-priced";
import PassPurchaseModal from "@/components/pass/PassPurchaseModal";
import { PassHeroBanner } from "@/components/pass/PassHeroBanner";
import {
  clearClaimedRun,
  clearPendingClaim,
  readClaimedRun,
  readPendingClaim,
  rememberClaimedRun,
  rememberPendingClaim,
} from "@/lib/iet/pending-claim";
import {
  normalizeEliminationResult,
  type IetEliminationResult,
} from "@/lib/iet/format";
import type { GuestPartialResult } from "@/lib/iet/redaction";
import { IetEvidenceModel } from "./IetEvidenceModel";

const IET_BOOK_URL = "https://aspirantbook.com/books/upsc-elimination-technique";

function IetBookLink({ label }: { label: string }) {
  return (
    <a
      href={IET_BOOK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
    >
      {label}
    </a>
  );
}

function renderHighlightedQuote(text: string, spans: string[]): React.ReactNode {
  const uniqueSpans = Array.from(new Set(spans.map((s) => s.trim()).filter(Boolean)));
  if (uniqueSpans.length === 0) return text;

  // Find non-overlapping matches of exact spans in order of appearance.
  const ranges: Array<{ start: number; end: number }> = [];
  for (const span of uniqueSpans) {
    let idx = text.indexOf(span);
    while (idx !== -1) {
      const end = idx + span.length;
      const overlaps = ranges.some((r) => idx < r.end && end > r.start);
      if (!overlaps) {
        ranges.push({ start: idx, end });
      }
      idx = text.indexOf(span, end);
    }
  }
  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a.start - b.start);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach((range, i) => {
    if (range.start > cursor) {
      nodes.push(text.slice(cursor, range.start));
    }
    nodes.push(
      <mark
        key={`${range.start}-${i}`}
        className="rounded bg-amber-200/80 px-0.5 text-foreground dark:bg-amber-500/30"
      >
        {text.slice(range.start, range.end)}
      </mark>
    );
    cursor = range.end;
  });
  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }
  return nodes;
}

interface IetHistoryRun {
  id: string;
  question: string;
  options: string[];
  result: IetEliminationResult | null;
  status: string;
  createdAt: string;
}

interface QuotaStatus {
  hasActivePass: boolean;
  freeUsed: number;
  freeLimit: number;
  dailyUsed: number;
  dailyCap: number;
}

function ThinkLikeExaminerContent() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Target className="h-4 w-4" />
        </div>
        <h2 className="text-base sm:text-lg font-bold text-foreground">
          Think like the examiner
        </h2>
      </div>

      <ol className="list-decimal space-y-2 pl-5 text-xs sm:text-sm leading-relaxed text-foreground">
        <li>Prelims is about identifying correct answers.</li>
        <li>
          Common mistakes:
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
            <li>Not using common sense</li>
            <li>Over-thinking, which ends in a wrong answer</li>
          </ul>
        </li>
        <li>
          Understand the mindset of the question setter. A statement is either correct or incorrect;
          as an aspirant you must detect the incorrect statement.
        </li>
        <li>
          Psychology of an incorrect statement: the examiner&apos;s task is to design a statement
          that is absolutely wrong. They design it to be less controversial, so there is no chance
          of it being correct in future.
        </li>
        <li>
          The <IetBookLink label="Elimination Technique Book" /> will help you build the Art of
          Solving papers.
        </li>
        <li>
          Understand paper solving, the game of probability:
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
            <li>35 questions are easy</li>
            <li>10-15 are difficult</li>
            <li>In 50-55 you can easily eliminate 2 options</li>
            <li>Total target: about 90 attempts</li>
            <li>Logical guessing and a little luck</li>
          </ul>
        </li>
      </ol>
    </div>
  );
}

const SAMPLE_MCQ = `With reference to the Indian Parliament, consider the following statements:
(a) A Money Bill can only be introduced in the Lok Sabha.
(b) The Rajya Sabha can amend or reject a Money Bill within 14 days.
(c) The Speaker of the Lok Sabha never decides whether a bill is a Money Bill.
(d) A Money Bill always requires a joint sitting of both Houses.`;

export interface IetClientProps {
  pricing?: {
    price: number | null;
    originalPrice: number | null;
  };
  initialHasIetPurchase?: boolean;
}

export default function IetClient({
  pricing,
  initialHasIetPurchase = false,
}: IetClientProps = {}) {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const isAuthenticated = sessionStatus === "authenticated" && Boolean(session?.user?.id);
  const { requireLogin } = useLoginGate();
  const passStatus = usePassStatus();
  const hasActivePass = Boolean(passStatus.hasActivePass);
  const passPending = passStatus.isLoading || passStatus.error;
  const [hasIetPurchase, setHasIetPurchase] = useState(initialHasIetPurchase);
  const isIetPriced = isIndividuallyPriced(pricing?.price);
  const { handleBuyNow, isProcessing: isBuyingIet } = useSamePageBuyNow();
  const hasIetFullAccess = hasActivePass || hasIetPurchase;

  const {
    isOpen: isPassModalOpen,
    openPassModal,
    closePassModal,
  } = usePassPurchaseModal({
    isAuthenticated,
    hasActivePass,
    onSuccess: () => {
      void fetchHistory();
    },
  });

  const [inputText, setInputText] = useState("");
  const [mobileTab, setMobileTab] = useState<"input" | "analysis">("input");
  const [loading, setLoading] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dailyCapReached, setDailyCapReached] = useState(false);
  const [guestLockedRunId, setGuestLockedRunId] = useState<string | null>(null);
  const [guestQuotaExhausted, setGuestQuotaExhausted] = useState(false);
  const [guestPartial, setGuestPartial] = useState<{
    question: string;
    partial: GuestPartialResult | null;
  } | null>(null);

  const [activeRun, setActiveRun] = useState<{
    id: string;
    question: string;
    options: string[];
    result: IetEliminationResult;
  } | null>(null);

  const [history, setHistory] = useState<IetHistoryRun[]>([]);
  const [quota, setQuota] = useState<QuotaStatus | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetch("/api/iet/history", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.runs)) {
        setHistory(
          data.runs.map((run: Record<string, unknown>) => ({
            id: String(run.id),
            question: typeof run.question === "string" ? run.question : "",
            options: Array.isArray(run.options) ? (run.options as string[]) : [],
            result: normalizeEliminationResult(run.result),
            status: typeof run.status === "string" ? run.status : "completed",
            createdAt: typeof run.createdAt === "string" ? run.createdAt : "",
          }))
        );
      }
      if (data.quota) {
        setQuota(data.quota);
      }
    } catch {
      // Non-fatal: history is secondary to the current analysis.
    }
  }, [isAuthenticated]);

  const handleBuyIet = useCallback(() => {
    if (!isIetPriced || isBuyingIet) return;
    void handleBuyNow(
      {
        type: "iet",
        id: "iet",
        title: "Elimination Techniques (IET)",
        price: pricing!.price!,
        isFree: false,
      },
      () => {
        setHasIetPurchase(true);
        void fetchHistory();
        router.refresh();
      }
    );
  }, [isIetPriced, isBuyingIet, handleBuyNow, pricing, fetchHistory, router]);

  const applyRun = useCallback(
    (run: { id: string; question: string; options: unknown; result: unknown }) => {
      const result = normalizeEliminationResult(run.result);
      if (!result) return;
      setGuestLockedRunId(null);
      setGuestQuotaExhausted(false);
      setGuestPartial(null);
      setErrorMsg(null);
      setActiveRun({
        id: run.id,
        question: run.question,
        options: Array.isArray(run.options) ? run.options : [],
        result,
      });
      // Keep the pasted text across a login redirect / claim.
      if (run.question) {
        setInputText((current) => current || run.question);
      }
      setMobileTab("analysis");
    },
    []
  );

  const claimGuestRun = useCallback(async () => {
    if (!isAuthenticated) return;
    setClaiming(true);
    try {
      const res = await fetch("/api/iet/claim", { method: "POST" });
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (data?.quota) {
        setQuota(data.quota);
      }
      if (data?.claimed && data.run && data.run.result) {
        applyRun({
          id: data.run.id,
          question: data.run.question,
          options: data.run.options,
          result: data.run.result,
        });
        rememberClaimedRun({
          id: data.run.id,
          question: data.run.question,
          options: Array.isArray(data.run.options) ? data.run.options : [],
          result: data.run.result,
          savedAt: Date.now(),
        });
        clearPendingClaim();
        void fetchHistory();
        return;
      }

      // A previous mount may already have claimed the run (the claim route is
      // idempotent and clears the guest cookie). The pending marker survives
      // that remount; resolve it from history by runId and show it directly.
      const pending = readPendingClaim();
      if (!pending) return;
      const historyRes = await fetch("/api/iet/history", { cache: "no-store" });
      if (!historyRes.ok) return;
      const historyData = await historyRes.json().catch(() => null);
      if (Array.isArray(historyData?.runs)) {
        setHistory(
          historyData.runs.map((run: Record<string, unknown>) => ({
            id: String(run.id),
            question: typeof run.question === "string" ? run.question : "",
            options: Array.isArray(run.options) ? (run.options as string[]) : [],
            result: normalizeEliminationResult(run.result),
            status: typeof run.status === "string" ? run.status : "completed",
            createdAt: typeof run.createdAt === "string" ? run.createdAt : "",
          }))
        );
      }
      if (historyData?.quota) {
        setQuota(historyData.quota);
      }
      const runs: IetHistoryRun[] = Array.isArray(historyData?.runs) ? historyData.runs : [];
      const match =
        (pending.runId ? runs.find((r) => r.id === pending.runId) : undefined) ??
        runs.find((r) => r.status === "completed" && r.result);
      if (match?.result) {
        applyRun({
          id: match.id,
          question: match.question,
          options: match.options,
          result: match.result,
        });
        rememberClaimedRun({
          id: match.id,
          question: match.question,
          options: Array.isArray(match.options) ? match.options : [],
          result: match.result,
          savedAt: Date.now(),
        });
        clearPendingClaim();
      }
    } catch {
      // Non-fatal: the result is still available in Recent Analyses.
    } finally {
      setClaiming(false);
    }
  }, [applyRun, fetchHistory, isAuthenticated]);

  const autoClaimStartedRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Restore a result claimed before a post-login remount wiped React state.
    const cached = readClaimedRun();
    if (cached) {
      applyRun(cached as unknown as {
        id: string;
        question: string;
        options: unknown;
        result: unknown;
      });
    }

    // P5: the pasted text is stashed before the login redirect; restore it even
    // if the claim response itself is delayed.
    const pending = readPendingClaim();
    if (pending?.inputText) {
      setInputText((current) => current || pending.inputText || "");
    }

    if (autoClaimStartedRef.current) return;
    autoClaimStartedRef.current = true;

    // The guest cookie is httpOnly, so JS cannot check it. Always attempt the
    // claim once per authenticated mount; the server decides whether there is
    // anything to claim and is idempotent for concurrent calls.
    void claimGuestRun();
    void fetchHistory();
  }, [applyRun, claimGuestRun, fetchHistory, isAuthenticated]);

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (loading) return;

    const trimmed = inputText.trim();
    if (!trimmed) {
      setErrorMsg("Please paste a UPSC Prelims MCQ with 4 options (a, b, c, d).");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setDailyCapReached(false);
    setGuestQuotaExhausted(false);
    // A new analysis supersedes any cached claimed result.
    clearClaimedRun();

    try {
      const res = await fetch("/api/iet/eliminate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data?.code === "GUEST_LIMIT_REACHED" || (res.status === 403 && data?.loginRequired)) {
          setActiveRun(null);
          setGuestPartial(null);
          setGuestQuotaExhausted(true);
          setMobileTab("analysis");
          setErrorMsg("Free guest limit reached.");
          return;
        }
        if (data?.code === "FREE_QUOTA_EXCEEDED" || data?.passRequired) {
          setErrorMsg(data.error || "Free limit reached. Get AspirantBook Pass to continue.");
          openPassModal();
          return;
        }
        if (data?.code === "PASS_DAILY_CAP_REACHED" || data?.dailyCapReached) {
          setDailyCapReached(true);
          setErrorMsg(data.error || "Daily limit reached, try tomorrow.");
          return;
        }
        setErrorMsg(data.error || "Unable to analyze this question right now.");
        return;
      }

      if (data.locked) {
        // Guest run: server returns only top-2 visible options; locked parts are absent.
        setActiveRun(null);
        setGuestLockedRunId(data.runId || "locked");
        setGuestPartial({
          question: typeof data.question === "string" ? data.question : trimmed,
          partial: data.partial ?? null,
        });
        setMobileTab("analysis");
        return;
      }

      if (data.result) {
        applyRun({
          id: data.runId,
          question: data.question,
          options: data.options,
          result: data.result,
        });
        void fetchHistory();
      }
    } catch {
      setErrorMsg("Network error while analyzing question. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInputText("");
    setActiveRun(null);
    setGuestLockedRunId(null);
    setGuestQuotaExhausted(false);
    setGuestPartial(null);
    setErrorMsg(null);
    setDailyCapReached(false);
    setMobileTab("input");
    clearPendingClaim();
    clearClaimedRun();
  };

  const handleLoginClick = () => {
    // Remember the locked guest run + pasted text before the login modal
    // navigates away (P5/P6).
    rememberPendingClaim(guestLockedRunId, inputText);
    requireLogin(undefined, "/iet");
  };

  const confidenceBadgeClass = (confidence: string) => {
    if (confidence === "high") {
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    }
    if (confidence === "medium") {
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
    }
    return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
  };

  const optionTextFor = (letter: "a" | "b" | "c" | "d") => {
    if (!activeRun) return "";
    const index = ["a", "b", "c", "d"].indexOf(letter);
    return activeRun.options[index] ?? "";
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              <IetBookLink label="UPSC Prelims Intelligent Elimination Techniques (IET)" />
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAuthenticated && quota && (
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">
              {quota.hasActivePass ? (
                <>
                  <Crown className="h-3.5 w-3.5 text-amber-500" />
                  <span>
                    Pass: {quota.dailyUsed}/{quota.dailyCap} today
                  </span>
                </>
              ) : (
                <>
                  <Target className="h-3.5 w-3.5 text-primary" />
                  <span>
                    Free: {quota.freeUsed}/{quota.freeLimit} used
                  </span>
                </>
              )}
            </div>
          )}

          {isIetPriced && hasActivePass && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              Included in your Pass
            </span>
          )}

          {isIetPriced && !hasIetFullAccess && !passPending && (
            <button
              type="button"
              onClick={handleBuyIet}
              disabled={isBuyingIet}
              data-testid="iet-header-buy-btn"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
            >
              <span>
                {isBuyingIet
                  ? "Opening checkout…"
                  : `Buy ₹${pricing!.price!.toLocaleString("en-IN")}`}
              </span>
            </button>
          )}

          {!isIetPriced && isAuthenticated && !hasActivePass && (
            <button
              type="button"
              onClick={() => openPassModal()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-amber-600 transition-colors"
            >
              <Crown className="h-3.5 w-3.5" />
              Get Pass
            </button>
          )}
        </div>
      </div>

      {/* Priced IET purchase banner (when admin sets IET price and user has no Pass/purchase) */}
      {isIetPriced && !hasIetFullAccess && !passPending && (
        <div
          data-testid="iet-buy-banner"
          className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm"
        >
          <div className="space-y-1 min-w-0">
            <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 border border-amber-500/30">
              Individually Priced
            </span>
            <h2 className="text-sm sm:text-base font-bold text-foreground">
              Unlock Intelligent Elimination Technique (IET) Practice
            </h2>
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-black text-foreground">
                ₹{pricing!.price!.toLocaleString("en-IN")}
              </span>
              {typeof pricing?.originalPrice === "number" &&
                pricing.originalPrice > pricing.price! && (
                  <span className="text-sm text-muted-foreground line-through">
                    ₹{pricing.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleBuyIet}
            disabled={isBuyingIet}
            data-testid="iet-banner-buy-btn"
            className="min-h-[44px] shrink-0 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
          >
            {isBuyingIet
              ? "Opening checkout…"
              : `Buy ₹${pricing!.price!.toLocaleString("en-IN")}`}
          </button>
        </div>
      )}

      {/* Get Pass Hero Banner (unpriced IET only; hidden for Pass holders) */}
      {!isIetPriced && !hasActivePass && (
        <PassHeroBanner
          className="mb-4 sm:mb-6"
          testId="iet-pass-banner"
          pillText="PASS"
          title="Get Pass and unlock the Intelligent Elimination Technique to practice"
          body={
            <div className="space-y-1.5 text-xs text-white/90">
              <p className="font-semibold text-white">Prelims majorly depends on 3 things:</p>
              <ol className="list-decimal space-y-0.5 pl-4">
                <li>Consolidation &amp; Revision.</li>
                <li>Test paper practice every day for exam temperament.</li>
                <li>Developing methods to solve UPSC-type questions with elimination.</li>
              </ol>
              <p className="pt-0.5 leading-relaxed">
                This practice will help with #3. If you feel you are on the edge or at risk,
                regular elimination practice can help you gain crucial marks. This practice set
                covers many important elimination techniques.
              </p>
            </div>
          }
          buttonText="Get Pass"
          passPending={passPending}
          onGetPass={(el) => openPassModal(el)}
        />
      )}

      {/* Mobile Tabs (< md) */}
      <div className="mb-4 flex rounded-xl border border-border bg-muted/40 p-1 md:hidden" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "input"}
          onClick={() => setMobileTab("input")}
          className={`min-h-11 flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            mobileTab === "input"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Input
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "analysis"}
          onClick={() => setMobileTab("analysis")}
          className={`min-h-11 flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            mobileTab === "analysis"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Analysis
        </button>
      </div>

      {/* Main Two-Pane Grid on Desktop, Tabbed on Mobile */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {/* Left Pane: Input */}
        <section
          className={`${
            mobileTab === "input" ? "block" : "hidden"
          } md:block rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm`}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Paste UPSC Prelims MCQ</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  trackGaEvent("iet_sample_run", { action: "load_sample" });
                  setInputText(SAMPLE_MCQ);
                  setErrorMsg(null);
                }}
                className="text-xs font-medium text-primary hover:underline"
              >
                Load sample
              </button>
              {inputText && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-3">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={10}
              maxLength={4000}
              placeholder={`Paste question and 4 options, e.g.:\nQuestion text...\n(a) Option A\n(b) Option B\n(c) Option C\n(d) Option D`}
              className="w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              aria-label="MCQ Input"
            />

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Supports (a)-(d), a.-d., 1)-4), code and Statement I/II/III formats</span>
              <span>{inputText.length}/4000</span>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="flex-1">
                  <p className="font-medium">{errorMsg}</p>
                  {dailyCapReached && (
                    <p className="mt-1 text-muted-foreground">
                      Your Pass daily quota resets at 00:00 UTC.
                    </p>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || claiming}
              onClick={() => trackGaEvent("iet_sample_run", { action: "eliminate_options" })}
              className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing options...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Eliminate Options
                </>
              )}
            </button>
          </form>

          {/* Recent History (Logged-in only) */}
          {isAuthenticated && history.length > 0 && (
            <div className="mt-6 border-t border-border pt-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <History className="h-3.5 w-3.5" />
                Recent Analyses
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {history.slice(0, 8).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!item.result) return;
                      applyRun({
                        id: item.id,
                        question: item.question,
                        options: item.options,
                        result: item.result,
                      });
                    }}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      activeRun?.id === item.id
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border bg-background/60 text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <p className="truncate font-medium text-foreground">{item.question}</p>
                    {item.result?.recommended_answer && (
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Recommended: ({item.result.recommended_answer}) · {item.result.confidence}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right Pane: Analysis */}
        <section
          className={`${
            mobileTab === "analysis" ? "block" : "hidden"
          } md:block rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm`}
          data-testid="iet-analysis-pane"
        >
          {claiming ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="mt-3 text-sm font-medium text-foreground">
                Unlocking your analysis...
              </p>
            </div>
          ) : guestQuotaExhausted && !isAuthenticated ? (
            <div className="space-y-4" data-testid="iet-guest-exhausted">
              <div className="rounded-xl border border-primary/25 bg-card p-4 sm:p-5 text-center shadow-sm">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Lock className="h-5 w-5" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-foreground">
                  Your free guest trial is used
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                  Log in to get 5 free MCQ analyses.
                </p>
                <div className="sticky bottom-2 z-10 mt-4 rounded-xl bg-card/95 pt-1 backdrop-blur md:static md:bg-transparent md:pt-0">
                  <button
                    type="button"
                    onClick={handleLoginClick}
                    className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                    data-testid="iet-guest-exhausted-login"
                  >
                    <LogIn className="h-4 w-4" />
                    Log in to get 5 free analyses
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4 sm:p-5 text-left">
                <ThinkLikeExaminerContent />
              </div>
            </div>
          ) : guestLockedRunId && !isAuthenticated ? (
            <div className="space-y-4" data-testid="iet-guest-partial">
              {guestPartial?.question && (
                <div className="rounded-xl border border-border bg-muted/20 p-3.5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Question
                  </h2>
                  <p
                    className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground"
                    data-testid="iet-question-text"
                  >
                    {guestPartial.question}
                  </p>
                </div>
              )}

              {/* Top-2 highest-probability options clearly visible */}
              {guestPartial?.partial && guestPartial.partial.visible_options.length > 0 && (
                <div className="space-y-2" data-testid="iet-guest-visible-options">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Top Option Signals
                  </h3>
                  {guestPartial.partial.visible_options.map((opt) => (
                    <div
                      key={opt.option}
                      data-testid={`iet-guest-visible-option-${opt.option}`}
                      className={`rounded-xl border p-3 ${
                        opt.verdict === "low_prob"
                          ? "border-rose-500/25 bg-rose-500/5"
                          : opt.verdict === "likely_option"
                            ? "border-emerald-500/35 bg-emerald-500/5"
                            : "border-border bg-background/60"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {opt.verdict === "low_prob" ? (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                        ) : opt.verdict === "likely_option" ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="break-words text-sm font-semibold text-foreground">
                              ({opt.option}) {opt.text}
                            </p>
                            <span className="shrink-0 text-xs font-bold tabular-nums text-foreground">
                              {opt.pct}%
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                opt.verdict === "low_prob"
                                  ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                  : opt.verdict === "likely_option"
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {opt.verdict === "low_prob"
                                ? "Low probability"
                                : opt.verdict === "likely_option"
                                  ? "Higher signal"
                                  : "Neutral signal"}
                            </span>
                            {opt.badges.map((badge) => (
                              <span
                                key={badge}
                                className="inline-flex items-center rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[10px] font-semibold text-foreground"
                              >
                                {badge}
                              </span>
                            ))}
                          </div>
                          <div
                            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                            role="progressbar"
                            aria-valuenow={opt.pct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Option ${opt.option.toUpperCase()} probability`}
                          >
                            <div
                              className={`h-full rounded-full ${
                                opt.verdict === "low_prob"
                                  ? "bg-rose-500"
                                  : opt.verdict === "likely_option"
                                    ? "bg-emerald-500"
                                    : "bg-primary/60"
                              }`}
                              style={{ width: `${opt.pct}%` }}
                            />
                          </div>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {opt.reason}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Inline Blur Gate: client-side dummy placeholders only */}
              <div className="relative rounded-xl border border-border bg-muted/20 p-3 sm:p-4" data-testid="iet-guest-blur-gate">
                <div aria-hidden="true" className="select-none pointer-events-none space-y-2.5 blur-sm opacity-60">
                  {Array.from({ length: guestPartial?.partial?.locked_count ?? 2 }).map((_, idx) => (
                    <div
                      key={`locked-placeholder-${idx}`}
                      className="rounded-xl border border-border bg-background/60 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          Option breakdown locked for preview
                        </span>
                        <span className="text-xs font-bold text-muted-foreground">--%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted" />
                      <p className="text-xs text-muted-foreground">
                        Sign in to view remaining option reasoning and signal badges.
                      </p>
                    </div>
                  ))}
                  <div className="rounded-xl border border-border bg-background/60 p-3">
                    <p className="text-xs font-semibold text-foreground">Conclusion &amp; Recommendation</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Recommended pick, confidence level, and evidence model are unlocked after login.
                    </p>
                  </div>
                </div>

                {/* Inline login card in normal page flow */}
                <div
                  className="mt-3 rounded-xl border border-primary/25 bg-card/95 p-4 text-center shadow-sm backdrop-blur"
                  data-testid="iet-guest-lock"
                >
                  <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Lock className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">
                    Log in to see the full analysis
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                    Your analysis is saved and will open right after you log in.
                  </p>
                  <div className="sticky bottom-2 z-10 mt-3 rounded-xl bg-card/95 pt-1 backdrop-blur md:static md:bg-transparent md:pt-0">
                    <button
                      type="button"
                      onClick={handleLoginClick}
                      className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                      data-testid="iet-login-to-unlock"
                    >
                      <LogIn className="h-4 w-4" />
                      Log in to see the full analysis
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : activeRun ? (
            <div className="space-y-4" data-testid="iet-result-view">
              {/* Question text (restored after claim) */}
              <div className="rounded-xl border border-border bg-muted/20 p-3.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Question
                </h2>
                <p
                  className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground"
                  data-testid="iet-question-text"
                >
                  {activeRun.question}
                </p>
              </div>

              {/* a) Header strip: question type + confidence chip + Best IET pick */}
              {(() => {
                const recOpt = activeRun.result.options.find(
                  (o) => o.option === activeRun.result.recommended_answer
                );
                const recPct = recOpt?.pct ?? 0;
                return (
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3"
                    data-testid="iet-header-strip"
                  >
                    <div className="flex flex-wrap items-center gap-2" data-testid="iet-recommended">
                      <span className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground">
                        {activeRun.result.question_type}
                      </span>
                      <p className="text-base font-bold text-primary sm:text-lg">
                        Best <IetBookLink label="IET" /> pick: (
                        {activeRun.result.recommended_answer.toUpperCase()}) {recPct}%
                        {activeRun.result.tied ? (
                          <span className="ml-1.5 text-xs font-medium text-muted-foreground">
                            (tied)
                          </span>
                        ) : null}
                      </p>
                      {activeRun.result.too_close_to_call ? (
                        <span
                          className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300"
                          data-testid="iet-too-close"
                        >
                          Too close to call
                        </span>
                      ) : null}
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${confidenceBadgeClass(
                        activeRun.result.confidence
                      )}`}
                    >
                      {activeRun.result.confidence} confidence
                    </span>
                  </div>
                );
              })()}

              {/* Polity & Economy warning banner */}
              {activeRun.result.polity_economy_warning && (
                <div
                  role="note"
                  className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    <IetBookLink label="Elimination Technique" /> heuristics are less reliable for
                    Polity &amp; Economy. Statement probabilities are dampened toward 50%.
                  </p>
                </div>
              )}

              {/* b) Statement cards (code & assertion questions) */}
              {activeRun.result.statements.length > 0 && (
                <div className="space-y-2.5" data-testid="iet-statements-list">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Statement Analysis
                  </h3>
                  {activeRun.result.statements.map((stmt) => {
                    const spans = stmt.hits.map((h) => h.quoted_span);
                    const verdictChip =
                      stmt.label === "likely_false" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                          <XCircle className="h-3.5 w-3.5" />
                          Likely false · {100 - stmt.pct_true}% false
                        </span>
                      ) : stmt.label === "likely_true" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Likely true · {stmt.pct_true}% true
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Uncertain · {stmt.pct_true}%
                        </span>
                      );

                    return (
                      <div
                        key={stmt.index}
                        className="rounded-xl border border-border bg-background/70 p-3 space-y-2"
                        data-testid={`iet-statement-${stmt.index}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-semibold text-muted-foreground">
                              Statement {stmt.index}
                            </span>
                            {stmt.unstable ? (
                              <span
                                className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300"
                                data-testid={`iet-statement-${stmt.index}-unstable`}
                              >
                                Unstable
                              </span>
                            ) : null}
                          </div>
                          {verdictChip}
                        </div>

                        <blockquote className="border-l-2 border-primary/40 bg-muted/30 py-1.5 pl-3 pr-2 rounded-r-lg text-sm leading-relaxed text-foreground">
                          {renderHighlightedQuote(stmt.text, spans)}
                        </blockquote>

                        {stmt.hits.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            No <IetBookLink label="Elimination Technique" /> signal applies
                          </p>
                        ) : (
                          <div className="space-y-1.5">
                            {stmt.hits.map((hit, idx) => (
                              <div key={`${hit.display_name ?? hit.rule_name}-${idx}`} className="space-y-0.5">
                                <span className="inline-flex items-center rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-semibold text-foreground">
                                  {hit.display_name ?? hit.rule_name}
                                </span>
                                <p className="text-xs font-medium text-foreground">{hit.why}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* c) Options list with % bars */}
              <div className="space-y-2" data-testid="iet-options-list">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Option Probabilities
                </h3>
                {activeRun.result.options.map((opt) => (
                  <div
                    key={opt.option}
                    data-testid={`iet-option-${opt.option}`}
                    className={`rounded-xl border p-3 transition-colors ${
                      opt.is_recommended
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : opt.is_low_prob
                          ? "border-rose-500/25 bg-rose-500/5"
                          : "border-border bg-background/60"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {opt.is_low_prob ? (
                        <XCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-rose-500"
                          aria-label="Low probability"
                        />
                      ) : opt.is_recommended ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                          aria-label="Recommended pick"
                        />
                      ) : (
                        <Circle
                          className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                          aria-label="Neutral"
                        />
                      )}
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="break-words text-sm font-semibold text-foreground">
                            ({opt.option}) {optionTextFor(opt.option)}
                          </p>
                          <span className="shrink-0 text-xs font-bold tabular-nums text-foreground">
                            {opt.pct}%
                          </span>
                        </div>
                        <div
                          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                          role="progressbar"
                          aria-valuenow={opt.pct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Option ${opt.option.toUpperCase()} probability`}
                        >
                          <div
                            className={`h-full rounded-full transition-all ${
                              opt.is_recommended
                                ? "bg-emerald-500"
                                : opt.is_low_prob
                                  ? "bg-rose-500"
                                  : "bg-primary/60"
                            }`}
                            style={{ width: `${opt.pct}%` }}
                          />
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {opt.reason}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* d) Conclusion block */}
              <div
                className="rounded-xl border border-primary/20 bg-primary/5 p-3"
                data-testid="iet-conclusion"
              >
                <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Conclusion
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {activeRun.result.conclusion}
                </p>
              </div>

              {/* e) Collapsible Evidence Aggregation Model */}
              <IetEvidenceModel result={activeRun.result} />

              {/* Compact CTA card under every result */}
              <div
                className="flex flex-col gap-2 rounded-xl border border-primary/25 bg-primary/5 p-3 sm:flex-row sm:items-center sm:justify-between"
                data-testid="iet-book-cta"
              >
                <div className="flex items-start gap-2.5">
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Go deeper: the complete{" "}
                      <IetBookLink label="Elimination Technique Book" />
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Master the full{" "}
                      <IetBookLink label="Elimination Technique" /> system in the book.
                    </p>
                  </div>
                </div>
                <a
                  href={IET_BOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-background px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                >
                  Read the book
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Required Disclaimer */}
              <div className="space-y-0.5 text-xs text-muted-foreground italic">
                <p>{activeRun.result.disclaimer}</p>
                <p>Heuristic guidance, not a guarantee. Processed by third-party AI services.</p>
              </div>
            </div>
          ) : (
            <div
              className="flex flex-col justify-between rounded-xl border border-dashed border-border bg-muted/20 p-4 sm:p-5 text-left"
              data-testid="iet-empty-state"
            >
              <ThinkLikeExaminerContent />
              <div className="mt-5 border-t border-border/60 pt-3 space-y-0.5 text-xs text-muted-foreground italic">
                <p>
                  AI-assisted elimination breakdown for exam practice purposes.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      {!isIetPriced && (
        <PassPurchaseModal
          isOpen={isPassModalOpen}
          onClose={closePassModal}
          onSuccess={() => {
            void fetchHistory();
          }}
        />
      )}
    </div>
  );
}
