/**
 * Pending-claim marker + claimed-result cache for the IET guest -> login flow.
 *
 * The login modal can trigger a full navigation / remount of IetClient, which
 * loses React state. These helpers persist just enough in sessionStorage (same
 * tab, survives full page loads) so the claimed result can be rendered again
 * without a click. Every access is wrapped in try/catch: private-mode or
 * storage-disabled browsers must never break the page.
 */

export const IET_PENDING_CLAIM_ENTRY = "iet.pendingClaim.v1";
export const IET_CLAIMED_RUN_KEY = "iet.claimedRun.v1";

const PENDING_TTL_MS = 30 * 60 * 1000;
const CLAIMED_RUN_TTL_MS = 5 * 60 * 1000;

export interface PendingClaimMarker {
  runId: string | null;
  /** Raw MCQ text the guest pasted, restored after the login redirect. */
  inputText: string | null;
  createdAt: number;
}

export interface CachedClaimedRun {
  id: string;
  question: string;
  options: string[];
  result: unknown;
  savedAt: number;
}

function canUseStorage(): boolean {
  try {
    return typeof window !== "undefined" && Boolean(window.sessionStorage);
  } catch {
    return false;
  }
}

export function rememberPendingClaim(
  runId: string | null,
  inputText: string | null = null
): void {
  if (!canUseStorage()) return;
  try {
    const marker: PendingClaimMarker = {
      runId,
      inputText: typeof inputText === "string" && inputText.trim() ? inputText : null,
      createdAt: Date.now(),
    };
    window.sessionStorage.setItem(IET_PENDING_CLAIM_ENTRY, JSON.stringify(marker));
  } catch {
    // Non-fatal: the claim-on-mount fallback still runs.
  }
}

export function readPendingClaim(): PendingClaimMarker | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.sessionStorage.getItem(IET_PENDING_CLAIM_ENTRY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingClaimMarker;
    if (!parsed || typeof parsed.createdAt !== "number") return null;
    if (Date.now() - parsed.createdAt > PENDING_TTL_MS) {
      clearPendingClaim();
      return null;
    }
    return {
      runId: typeof parsed.runId === "string" ? parsed.runId : null,
      inputText:
        typeof parsed.inputText === "string" && parsed.inputText.trim()
          ? parsed.inputText
          : null,
      createdAt: parsed.createdAt,
    };
  } catch {
    return null;
  }
}

export function clearPendingClaim(): void {
  if (!canUseStorage()) return;
  try {
    window.sessionStorage.removeItem(IET_PENDING_CLAIM_ENTRY);
  } catch {
    // Non-fatal.
  }
}

export function rememberClaimedRun(run: CachedClaimedRun): void {
  if (!canUseStorage()) return;
  try {
    window.sessionStorage.setItem(
      IET_CLAIMED_RUN_KEY,
      JSON.stringify({ ...run, savedAt: Date.now() })
    );
  } catch {
    // Non-fatal.
  }
}

export function readClaimedRun(): CachedClaimedRun | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.sessionStorage.getItem(IET_CLAIMED_RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedClaimedRun;
    if (!parsed || typeof parsed.id !== "string" || typeof parsed.savedAt !== "number") {
      return null;
    }
    if (!parsed.result || Date.now() - parsed.savedAt > CLAIMED_RUN_TTL_MS) {
      clearClaimedRun();
      return null;
    }
    return {
      id: parsed.id,
      question: typeof parsed.question === "string" ? parsed.question : "",
      options: Array.isArray(parsed.options) ? (parsed.options as string[]) : [],
      result: parsed.result,
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
}

export function clearClaimedRun(): void {
  if (!canUseStorage()) return;
  try {
    window.sessionStorage.removeItem(IET_CLAIMED_RUN_KEY);
  } catch {
    // Non-fatal.
  }
}
