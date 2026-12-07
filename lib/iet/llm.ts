/**
 * Multi-provider OpenAI-compatible LLM client for IET semantic rule-hit extraction.
 * Ordered fallback chain: Gemini (Google AI Studio), OpenRouter, Groq.
 * Uses plain fetch, per-provider timeout (default 25s), overall deadline (60s),
 * in-memory cooldowns, <think>...</think> stripping, Zod validation, and
 * 1 retry on invalid JSON per provider.
 *
 * L2 (lib/iet/detector.ts) extracts word/number-based hits deterministically.
 * L3 (lib/iet/probability.ts) computes deterministic probabilities, rankings,
 * confidence, and conclusions.
 * L4 (this file) supports optional multi-run voting (IET_VOTE_RUNS, default 1
 * because Gemini free tier is 5 RPM) and optional model escalation
 * (IET_ESCALATE_MODEL) when top-2 gap < 10 points.
 *
 * IET_LLM_MOCK=1 is hard-disabled when NODE_ENV === "production".
 */
import { z } from "zod";
import { classifyQuestionText, type ParsedMcq } from "./parser";
import { buildIetPrompts, type BuildPromptOptions } from "./prompt";
import { detectDeterministicHits } from "./detector";
import {
  countWords,
  IET_OPTION_LETTERS,
  MAX_HIT_WHY_WORDS,
  MAX_TOTAL_HIT_WHY_WORDS,
  truncateWords,
  type IetEliminationResult,
  type IetOptionLetter,
  type IetSubjectArea,
} from "./format";
import {
  computeIetProbabilities,
  getIetRuleById,
  type IetRuleHit,
} from "./probability";
import { isSuspiciousLlmOutput, sanitizeLlmWhyText } from "./guardrails";

export type IetProviderName = "gemini" | "openrouter" | "groq";

export const DEFAULT_IET_PROVIDER_ORDER: readonly IetProviderName[] = [
  "gemini",
  "openrouter",
  "groq",
];

// UNVERIFIED model id for Google AI Studio OpenAI-compatible endpoint
export const DEFAULT_IET_GEMINI_MODEL = "gemini-4-hydrogen";
export const DEFAULT_IET_GEMINI_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai";

export const DEFAULT_IET_OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

export const DEFAULT_IET_GROQ_MODEL = "qwen/qwen3.8-27b";
export const DEFAULT_IET_GROQ_BASE_URL = "https://api.groq.com/openai/v1";

export const DEFAULT_IET_PROVIDER_TIMEOUT_MS = 25_000;
export const IET_LLM_TIMEOUT_MS = DEFAULT_IET_PROVIDER_TIMEOUT_MS;
export const IET_CHAIN_DEADLINE_MS = 60_000;
export const DEFAULT_IET_PROVIDER_COOLDOWN_S = 120;
export const IET_RETRY_AFTER_CAP_S = 300;
export const IET_AUTH_OR_CLIENT_COOLDOWN_S = 600;
export const IET_LLM_MAX_TOKENS = 4096;
export const IET_LLM_TEMPERATURE = 0.1;

const NEUTRAL_UNAVAILABLE_MESSAGE =
  "Elimination service is temporarily unavailable.";

export const IetLlmHitSchema = z.object({
  target: z.string().min(1),
  rule_id: z.string().min(1),
  quoted_span: z.string().min(1),
  why: z.string().min(1),
});

export const IetLlmHitsResponseSchema = z.object({
  question_type: z.enum(["code", "assertion", "standard"]).optional(),
  subject_area: z.enum(["polity_economy", "other"]).optional().default("other"),
  statements: z.array(z.string()).optional(),
  options: z.array(z.string()).optional(),
  hits: z.array(IetLlmHitSchema).max(20).default([]),
});

export type EliminationResult = IetEliminationResult;

export interface IetLlmUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
}

export class IetLlmError extends Error {
  public readonly statusCode: number;
  constructor(message: string, statusCode = 503) {
    super(message);
    this.name = "IetLlmError";
    this.statusCode = statusCode;
  }
}

export interface IetProviderConfig {
  provider: IetProviderName;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface RunIetEliminationOptions {
  now?: () => number;
  provider?: IetProviderName;
  fetchImpl?: typeof fetch;
}

// In-memory cooldown state per server instance: provider -> cooldownUntilEpochMs
const providerCooldowns = new Map<IetProviderName, number>();
const warnedUnknownProviders = new Set<string>();

export function resetIetProviderCooldowns(): void {
  providerCooldowns.clear();
  warnedUnknownProviders.clear();
}

export function isIetMockEnabled(): boolean {
  if (process.env.NODE_ENV === "production") {
    return false;
  }
  return process.env.IET_LLM_MOCK === "1";
}

export function getIetModelName(): string {
  const configured = process.env.IET_GROQ_MODEL?.trim();
  return configured || DEFAULT_IET_GROQ_MODEL;
}

export function getIetBaseUrl(): string {
  const configured = process.env.IET_GROQ_BASE_URL?.trim();
  return (configured || DEFAULT_IET_GROQ_BASE_URL).replace(/\/+$/, "");
}

function parsePositiveIntEnv(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getIetMaxTokens(): number {
  return parsePositiveIntEnv("IET_MAX_TOKENS", IET_LLM_MAX_TOKENS);
}

export function getIetProviderTimeoutMs(): number {
  return parsePositiveIntEnv("IET_PROVIDER_TIMEOUT_MS", DEFAULT_IET_PROVIDER_TIMEOUT_MS);
}

export function getIetProviderCooldownS(): number {
  return parsePositiveIntEnv("IET_PROVIDER_COOLDOWN_S", DEFAULT_IET_PROVIDER_COOLDOWN_S);
}

/**
 * Number of sequential voting runs (1-3). Defaults to 1 because free-tier
 * Gemini is limited to 5 RPM.
 */
export function getIetVoteRuns(): number {
  const raw = process.env.IET_VOTE_RUNS?.trim();
  if (!raw) return 1;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(3, parsed);
}

export function getIetEscalateModel(): string | null {
  const raw = process.env.IET_ESCALATE_MODEL?.trim();
  return raw || null;
}

/**
 * Deterministic seeded permutation of [0 .. length - 1].
 */
export function seededPermutation(length: number, seed: number): number[] {
  const indices = Array.from({ length }, (_, i) => i);
  if (length <= 1 || seed === 0) return indices;
  let state = (seed * 2654435761) >>> 0;
  for (let i = indices.length - 1; i > 0; i -= 1) {
    state = (1664525 * state + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }
  return indices;
}

export function getIetProviderOrder(): IetProviderName[] {
  const raw = process.env.IET_PROVIDER_ORDER?.trim();
  if (!raw) {
    return [...DEFAULT_IET_PROVIDER_ORDER];
  }
  const seen = new Set<IetProviderName>();
  const ordered: IetProviderName[] = [];
  for (const part of raw.split(",")) {
    const name = part.trim().toLowerCase();
    if (!name) continue;
    if (name === "gemini" || name === "openrouter" || name === "groq") {
      if (!seen.has(name)) {
        seen.add(name);
        ordered.push(name);
      }
    } else if (!warnedUnknownProviders.has(name)) {
      warnedUnknownProviders.add(name);
      console.warn("iet-llm: ignoring unknown provider in IET_PROVIDER_ORDER", {
        provider: name,
      });
    }
  }
  return ordered;
}

export function getIetProviderConfig(provider: IetProviderName): IetProviderConfig | null {
  if (provider === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) return null;
    const baseUrl = (
      process.env.IET_GEMINI_BASE_URL?.trim() || DEFAULT_IET_GEMINI_BASE_URL
    ).replace(/\/+$/, "");
    const model = process.env.IET_GEMINI_MODEL?.trim() || DEFAULT_IET_GEMINI_MODEL;
    return { provider, baseUrl, apiKey, model };
  }

  if (provider === "openrouter") {
    const apiKey = process.env.OPENROUTER_API_KEY?.trim();
    const model = process.env.IET_OPENROUTER_MODEL?.trim();
    if (!apiKey || !model) return null;
    const baseUrl = (
      process.env.IET_OPENROUTER_BASE_URL?.trim() || DEFAULT_IET_OPENROUTER_BASE_URL
    ).replace(/\/+$/, "");
    return { provider, baseUrl, apiKey, model };
  }

  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;
  const baseUrl = getIetBaseUrl();
  const model = getIetModelName();
  return { provider: "groq", baseUrl, apiKey, model };
}

/**
 * Strip <think>...</think> reasoning blocks (including unclosed trailing blocks),
 * unwrap markdown code fences, and extract the JSON object.
 */
export function stripThinkAndExtractJson(raw: string): string {
  let cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/gi, "")
    .trim();

  const jsonFence = cleaned.match(/```json\s*([\s\S]*?)```/i);
  if (jsonFence?.[1]) {
    cleaned = jsonFence[1].trim();
  } else {
    const genericFence = cleaned.match(/```\s*([\s\S]*?)```/);
    if (genericFence?.[1]) {
      cleaned = genericFence[1].trim();
    }
  }

  if (!cleaned.startsWith("{")) {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }
  }

  return cleaned;
}

/**
 * Validate LLM-returned hits against rules.json and exact substring presence
 * in the user's input. Never logs question text or spans.
 */
export function validateAndFilterHits(
  rawHits: readonly IetRuleHit[],
  fullInputText: string
): {
  validHits: IetRuleHit[];
  droppedUnknownRule: number;
  droppedMissingSpan: number;
} {
  let droppedUnknownRule = 0;
  let droppedMissingSpan = 0;
  const kept: IetRuleHit[] = [];
  let remainingWords = MAX_TOTAL_HIT_WHY_WORDS;

  for (const hit of rawHits) {
    const ruleId = hit.rule_id.trim();
    if (!getIetRuleById(ruleId)) {
      droppedUnknownRule += 1;
      continue;
    }

    const span = hit.quoted_span.trim();
    if (!span || !fullInputText.includes(span)) {
      droppedMissingSpan += 1;
      continue;
    }

    const cappedWhy = truncateWords(
      sanitizeLlmWhyText(hit.why),
      Math.min(MAX_HIT_WHY_WORDS, remainingWords)
    );
    const whyWords = countWords(cappedWhy);
    if (whyWords === 0) continue;
    remainingWords = Math.max(0, remainingWords - whyWords);

    kept.push({
      target: hit.target.trim(),
      rule_id: ruleId,
      quoted_span: span,
      why: cappedWhy,
      source: hit.source ?? "llm",
    });
  }

  if (droppedUnknownRule > 0 || droppedMissingSpan > 0) {
    console.info("iet-hits:", {
      keptHits: kept.length,
      droppedUnknownRule,
      droppedMissingSpan,
    });
  }

  return { validHits: kept, droppedUnknownRule, droppedMissingSpan };
}

/**
 * Merge L2 deterministic detector hits with L1/LLM semantic hits,
 * deduplicating by `target + rule_id` (detector hits take precedence).
 */
export function mergeAndDedupeHits(
  detectorHits: readonly IetRuleHit[],
  semanticHits: readonly IetRuleHit[]
): IetRuleHit[] {
  const seen = new Set<string>();
  const merged: IetRuleHit[] = [];

  for (const hit of detectorHits) {
    const key = `${hit.target.trim().toLowerCase()}|${hit.rule_id.trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({ ...hit, source: "detector" });
  }

  for (const hit of semanticHits) {
    const key = `${hit.target.trim().toLowerCase()}|${hit.rule_id.trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({ ...hit, source: hit.source ?? "llm" });
  }

  return merged;
}

/**
 * Aggregate semantic hits across N voting runs:
 *  - Keep a hit only if it appears in >= ceil(N / 2) runs (match on target+rule_id+quoted_span).
 *  - A statement whose semantic hits disagree across runs gets marked unstable.
 */
export function aggregateVotedHits(
  runHitsList: readonly (readonly IetRuleHit[])[]
): {
  consensusHits: IetRuleHit[];
  unstableStatements: number[];
} {
  const n = runHitsList.length;
  if (n === 0) return { consensusHits: [], unstableStatements: [] };
  if (n === 1) {
    return { consensusHits: [...runHitsList[0]], unstableStatements: [] };
  }

  const threshold = Math.ceil(n / 2);
  const counts = new Map<string, { count: number; hit: IetRuleHit }>();
  const perStatementKeys = new Map<number, Map<string, number>>();

  for (const runHits of runHitsList) {
    const seenInRun = new Set<string>();
    for (const hit of runHits) {
      const target = hit.target.trim().toLowerCase();
      const key = `${target}|${hit.rule_id.trim()}|${hit.quoted_span.trim()}`;
      if (seenInRun.has(key)) continue;
      seenInRun.add(key);

      const entry = counts.get(key);
      if (entry) {
        entry.count += 1;
      } else {
        counts.set(key, { count: 1, hit });
      }

      const stmtNum = Number.parseInt(target, 10);
      if (Number.isFinite(stmtNum) && stmtNum >= 1) {
        const stmtMap = perStatementKeys.get(stmtNum) ?? new Map<string, number>();
        stmtMap.set(key, (stmtMap.get(key) ?? 0) + 1);
        perStatementKeys.set(stmtNum, stmtMap);
      }
    }
  }

  const consensusHits: IetRuleHit[] = [];
  for (const { count, hit } of counts.values()) {
    if (count >= threshold) {
      consensusHits.push(hit);
    }
  }

  const unstableStatements: number[] = [];
  for (const [stmtNum, stmtMap] of perStatementKeys.entries()) {
    const hasDisagreement = Array.from(stmtMap.values()).some((c) => c < n);
    if (hasDisagreement) {
      unstableStatements.push(stmtNum);
    }
  }
  unstableStatements.sort((a, b) => a - b);

  return { consensusHits, unstableStatements };
}

function unmapShuffledHits(
  hits: readonly IetRuleHit[],
  stmtPerm: number[],
  optPerm: number[]
): IetRuleHit[] {
  return hits.map((hit) => {
    const targetLower = hit.target.trim().toLowerCase();
    const optIdx = IET_OPTION_LETTERS.indexOf(targetLower as IetOptionLetter);
    if (optIdx !== -1 && optPerm.length === 4) {
      const origOpt = IET_OPTION_LETTERS[optPerm[optIdx]];
      return { ...hit, target: origOpt };
    }
    const stmtPos = Number.parseInt(targetLower, 10);
    if (Number.isFinite(stmtPos) && stmtPos >= 1 && stmtPos <= stmtPerm.length) {
      const origStmt = stmtPerm[stmtPos - 1] + 1;
      return { ...hit, target: String(origStmt) };
    }
    return hit;
  });
}

function parseRawHitsResponse(
  raw: string,
  mcq?: ParsedMcq,
  promptOptions?: BuildPromptOptions
): {
  questionType: "code" | "assertion" | "standard";
  subject_area: IetSubjectArea;
  statements: string[];
  options: [string, string, string, string];
  semanticHits: IetRuleHit[];
} {
  const jsonText = stripThinkAndExtractJson(raw);
  const parsed = JSON.parse(jsonText);
  const validated = IetLlmHitsResponseSchema.parse(parsed);

  const fallbackMcq: ParsedMcq = mcq ?? {
    question: (validated.statements ?? []).join("\n"),
    options: [
      validated.options?.[0] ?? "Option A",
      validated.options?.[1] ?? "Option B",
      validated.options?.[2] ?? "Option C",
      validated.options?.[3] ?? "Option D",
    ],
  };

  const classified =
    fallbackMcq.questionType && Array.isArray(fallbackMcq.statements)
      ? {
          questionType: fallbackMcq.questionType,
          statements: fallbackMcq.statements,
        }
      : classifyQuestionText(fallbackMcq.question);

  const questionType = validated.question_type ?? classified.questionType;
  const statements =
    classified.statements.length > 0 ? classified.statements : validated.statements ?? [];

  const unmapped = promptOptions
    ? unmapShuffledHits(
        validated.hits.map((h) => ({ ...h, source: "llm" as const })),
        promptOptions.statementPermutation ?? statements.map((_, i) => i),
        promptOptions.optionPermutation ?? [0, 1, 2, 3]
      )
    : validated.hits.map((h) => ({ ...h, source: "llm" as const }));

  const fullInputText = `${fallbackMcq.question}\n${fallbackMcq.options.join("\n")}`;
  const { validHits } = validateAndFilterHits(unmapped, fullInputText);

  const suspicious = isSuspiciousLlmOutput(raw, validHits);
  if (suspicious) {
    console.warn("iet-llm: suspicious output detected; discarding LLM semantic hits");
  }

  return {
    questionType,
    subject_area: validated.subject_area as IetSubjectArea,
    statements,
    options: fallbackMcq.options,
    semanticHits: suspicious ? [] : validHits,
  };
}

export function parseAndValidateEliminationOutput(
  raw: string,
  mcq?: ParsedMcq
): EliminationResult {
  const parsed = parseRawHitsResponse(raw, mcq);
  const detectorHits = detectDeterministicHits({
    questionType: parsed.questionType,
    statements: parsed.statements,
    options: parsed.options,
  });
  const mergedHits = mergeAndDedupeHits(detectorHits, parsed.semanticHits);

  return computeIetProbabilities({
    questionType: parsed.questionType,
    subject_area: parsed.subject_area,
    statements: parsed.statements,
    options: parsed.options,
    hits: mergedHits,
  });
}

function buildMockResult(mcq: ParsedMcq): EliminationResult {
  const classified =
    mcq.questionType && Array.isArray(mcq.statements)
      ? {
          questionType: mcq.questionType,
          statements: mcq.statements,
        }
      : classifyQuestionText(mcq.question);

  const haystack = `${mcq.question} ${mcq.options.join(" ")}`.toLowerCase();
  const detectorHits = detectDeterministicHits({
    questionType: classified.questionType,
    statements: classified.statements,
    options: mcq.options,
  });

  const subject_area: IetSubjectArea =
    haystack.includes("parliament") || haystack.includes("money bill") || haystack.includes("constitution")
      ? "polity_economy"
      : "other";

  const semanticHits: IetRuleHit[] = [];
  if (haystack.includes("legally binding") && mcq.question.includes("legally binding")) {
    semanticHits.push({
      target: "2",
      rule_id: "IET-3",
      quoted_span: "legally binding",
      why: "Unqualified absolute claim triggers extreme-word rule.",
    });
  }
  const unstableStatements: number[] = [];
  if (haystack.includes("unstable_mock") && classified.statements.length >= 1) {
    unstableStatements.push(1);
  }

  const fullInputText = `${mcq.question}\n${mcq.options.join("\n")}`;
  const { validHits } = validateAndFilterHits(semanticHits, fullInputText);
  const mergedHits = mergeAndDedupeHits(detectorHits, validHits);

  const result = computeIetProbabilities({
    questionType: classified.questionType,
    subject_area,
    statements: classified.statements,
    options: mcq.options,
    hits: mergedHits,
    unstableStatements,
  });

  const nonce = process.env.IET_LLM_MOCK_NONCE?.trim() || "IET_NONCE_VERIFY_9911";
  result.conclusion = `${result.conclusion.replace(/\.$/, "")} [${nonce}].`;
  result.framing_note = result.conclusion;
  return result;
}

function readUsage(data: unknown): IetLlmUsage | undefined {
  if (!data || typeof data !== "object") return undefined;
  const usage = (data as { usage?: unknown }).usage;
  if (!usage || typeof usage !== "object") return undefined;
  const u = usage as Record<string, unknown>;
  const pick = (key: string): number | undefined =>
    typeof u[key] === "number" ? (u[key] as number) : undefined;
  const result: IetLlmUsage = {
    prompt_tokens: pick("prompt_tokens"),
    completion_tokens: pick("completion_tokens"),
    total_tokens: pick("total_tokens"),
  };
  return Object.values(result).some((v) => typeof v === "number") ? result : undefined;
}

function parseRetryAfterSeconds(headers: Headers): number | null {
  const raw = headers.get("retry-after")?.trim();
  if (!raw || !/^\d+$/.test(raw)) return null;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.min(parsed, IET_RETRY_AFTER_CAP_S);
}

type ProviderCallOutcome =
  | { kind: "ok"; content: string; usage?: IetLlmUsage; status: number; latencyMs: number }
  | { kind: "retryable_http"; status: number; cooldownS: number; latencyMs: number }
  | { kind: "auth_or_client_http"; status: number; cooldownS: number; latencyMs: number }
  | { kind: "network_or_timeout"; status: number | null; cooldownS: number; latencyMs: number; outcome: string }
  | { kind: "empty"; status: number; latencyMs: number };

async function callProviderChatCompletions(
  config: IetProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number,
  maxTokens: number,
  now: () => number,
  fetchImpl: typeof fetch
): Promise<ProviderCallOutcome> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = now();

  try {
    const res = await fetchImpl(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: IET_LLM_TEMPERATURE,
        max_tokens: maxTokens,
      }),
      signal: controller.signal,
    });

    const latencyMs = Math.max(0, now() - startedAt);

    if (!res.ok) {
      const status = res.status;
      if (status === 401 || status === 403) {
        return {
          kind: "auth_or_client_http",
          status,
          cooldownS: IET_AUTH_OR_CLIENT_COOLDOWN_S,
          latencyMs,
        };
      }
      if (status === 429 || status === 408 || status >= 500) {
        const retryAfterS = parseRetryAfterSeconds(res.headers);
        const cooldownS = retryAfterS !== null ? retryAfterS : getIetProviderCooldownS();
        return { kind: "retryable_http", status, cooldownS, latencyMs };
      }
      return {
        kind: "auth_or_client_http",
        status,
        cooldownS: IET_AUTH_OR_CLIENT_COOLDOWN_S,
        latencyMs,
      };
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      return { kind: "empty", status: res.status, latencyMs };
    }
    return { kind: "ok", content, usage: readUsage(data), status: res.status, latencyMs };
  } catch (err) {
    const latencyMs = Math.max(0, now() - startedAt);
    const isAbort = err instanceof Error && err.name === "AbortError";
    return {
      kind: "network_or_timeout",
      status: null,
      cooldownS: getIetProviderCooldownS(),
      latencyMs,
      outcome: isAbort ? "timeout" : "network_error",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function runSingleProviderPass(
  mcq: ParsedMcq,
  activeConfigs: IetProviderConfig[],
  promptOptions: BuildPromptOptions,
  deadlineMs: number,
  providerTimeoutMs: number,
  maxTokens: number,
  now: () => number,
  fetchImpl: typeof fetch
): Promise<{
  parsed: ReturnType<typeof parseRawHitsResponse>;
  modelUsed: string;
  providerUsed: IetProviderName;
  usage?: IetLlmUsage;
}> {
  const { systemPrompt, userPrompt } = buildIetPrompts(mcq, promptOptions);

  for (const config of activeConfigs) {
    const remainingMs = deadlineMs - now();
    if (remainingMs <= 0) {
      console.error("iet-llm:", {
        provider: config.provider,
        model: config.model,
        attempt: 0,
        status: null,
        latencyMs: 0,
        outcome: "chain_deadline_exceeded",
      });
      break;
    }

    for (let attempt = 1; attempt <= 2; attempt++) {
      const attemptRemainingMs = deadlineMs - now();
      if (attemptRemainingMs <= 0) {
        console.error("iet-llm:", {
          provider: config.provider,
          model: config.model,
          attempt,
          status: null,
          latencyMs: 0,
          outcome: "chain_deadline_exceeded",
        });
        throw new IetLlmError(NEUTRAL_UNAVAILABLE_MESSAGE, 503);
      }

      const effectiveTimeoutMs = Math.min(providerTimeoutMs, attemptRemainingMs);
      const outcome = await callProviderChatCompletions(
        config,
        systemPrompt,
        userPrompt,
        effectiveTimeoutMs,
        maxTokens,
        now,
        fetchImpl
      );

      if (outcome.kind === "auth_or_client_http") {
        providerCooldowns.set(config.provider, now() + outcome.cooldownS * 1000);
        console.error("iet-llm:", {
          provider: config.provider,
          model: config.model,
          attempt,
          status: outcome.status,
          latencyMs: outcome.latencyMs,
          outcome: outcome.status === 401 || outcome.status === 403 ? "auth_error" : "client_error",
        });
        break;
      }

      if (outcome.kind === "retryable_http") {
        providerCooldowns.set(config.provider, now() + outcome.cooldownS * 1000);
        console.warn("iet-llm:", {
          provider: config.provider,
          model: config.model,
          attempt,
          status: outcome.status,
          latencyMs: outcome.latencyMs,
          outcome: "retryable_http_error",
        });
        break;
      }

      if (outcome.kind === "network_or_timeout") {
        providerCooldowns.set(config.provider, now() + outcome.cooldownS * 1000);
        console.warn("iet-llm:", {
          provider: config.provider,
          model: config.model,
          attempt,
          status: outcome.status,
          latencyMs: outcome.latencyMs,
          outcome: outcome.outcome,
        });
        break;
      }

      if (outcome.kind === "empty") {
        console.warn("iet-llm:", {
          provider: config.provider,
          model: config.model,
          attempt,
          status: outcome.status,
          latencyMs: outcome.latencyMs,
          outcome: "empty_completion",
        });
        continue;
      }

      try {
        const parsed = parseRawHitsResponse(outcome.content, mcq, promptOptions);
        console.info("iet-llm:", {
          provider: config.provider,
          model: config.model,
          attempt,
          status: outcome.status,
          latencyMs: outcome.latencyMs,
          outcome: "success",
        });
        return {
          parsed,
          modelUsed: config.model,
          providerUsed: config.provider,
          usage: outcome.usage,
        };
      } catch {
        console.warn("iet-llm:", {
          provider: config.provider,
          model: config.model,
          attempt,
          status: outcome.status,
          latencyMs: outcome.latencyMs,
          outcome: "invalid_output",
        });
      }
    }
  }

  throw new IetLlmError(NEUTRAL_UNAVAILABLE_MESSAGE, 503);
}

export async function runIetElimination(
  mcq: ParsedMcq,
  options: RunIetEliminationOptions = {}
): Promise<{
  result: EliminationResult;
  modelUsed: string;
  providerUsed?: IetProviderName | "mock";
  usage?: IetLlmUsage;
}> {
  if (isIetMockEnabled()) {
    const model = getIetModelName();
    return {
      result: buildMockResult(mcq),
      modelUsed: `${model}-mock`,
      providerUsed: "mock",
    };
  }

  const now = options.now ?? Date.now;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const deadlineMs = now() + IET_CHAIN_DEADLINE_MS;
  const providerTimeoutMs = getIetProviderTimeoutMs();
  const maxTokens = getIetMaxTokens();
  const voteRuns = getIetVoteRuns();
  const escalateModel = getIetEscalateModel();

  const candidateOrder: IetProviderName[] = options.provider
    ? [options.provider]
    : getIetProviderOrder();

  const activeConfigs: IetProviderConfig[] = [];
  for (const name of candidateOrder) {
    const cfg = getIetProviderConfig(name);
    if (!cfg) continue;
    const cooldownUntil = providerCooldowns.get(name);
    if (cooldownUntil !== undefined && now() < cooldownUntil) {
      continue;
    }
    if (cooldownUntil !== undefined && now() >= cooldownUntil) {
      providerCooldowns.delete(name);
    }
    activeConfigs.push(cfg);
  }

  if (activeConfigs.length === 0) {
    console.error("iet: no provider available");
    throw new IetLlmError(NEUTRAL_UNAVAILABLE_MESSAGE, 503);
  }

  const classified =
    mcq.questionType && Array.isArray(mcq.statements)
      ? { questionType: mcq.questionType, statements: mcq.statements }
      : classifyQuestionText(mcq.question);

  const runHitsList: IetRuleHit[][] = [];
  let lastPass: Awaited<ReturnType<typeof runSingleProviderPass>> | null = null;

  for (let runIdx = 0; runIdx < voteRuns; runIdx += 1) {
    if (runIdx > 0 && now() >= deadlineMs) {
      break;
    }
    const promptOptions: BuildPromptOptions = {
      statementPermutation: seededPermutation(classified.statements.length, runIdx),
      optionPermutation: seededPermutation(4, runIdx),
    };
    try {
      const pass = await runSingleProviderPass(
        mcq,
        activeConfigs,
        promptOptions,
        deadlineMs,
        providerTimeoutMs,
        maxTokens,
        now,
        fetchImpl
      );
      lastPass = pass;
      runHitsList.push(pass.parsed.semanticHits);
    } catch (err) {
      if (runHitsList.length === 0) throw err;
      break;
    }
  }

  if (!lastPass) {
    throw new IetLlmError(NEUTRAL_UNAVAILABLE_MESSAGE, 503);
  }

  const detectorHits = detectDeterministicHits({
    questionType: lastPass.parsed.questionType,
    statements: lastPass.parsed.statements,
    options: lastPass.parsed.options,
  });

  const { consensusHits, unstableStatements } = aggregateVotedHits(runHitsList);
  let mergedHits = mergeAndDedupeHits(detectorHits, consensusHits);
  let result = computeIetProbabilities({
    questionType: lastPass.parsed.questionType,
    subject_area: lastPass.parsed.subject_area,
    statements: lastPass.parsed.statements,
    options: lastPass.parsed.options,
    hits: mergedHits,
    unstableStatements,
  });

  // Optional escalation pass if top-2 gap < 10 points and deadline allows
  if (escalateModel && now() < deadlineMs) {
    const sorted = [...result.options].sort((a, b) => b.pct - a.pct);
    const gap = (sorted[0]?.pct ?? 0) - (sorted[1]?.pct ?? 0);
    if (gap < 10) {
      const escalatedConfigs = activeConfigs.map((c) => ({ ...c, model: escalateModel }));
      try {
        const escPass = await runSingleProviderPass(
          mcq,
          escalatedConfigs,
          {},
          deadlineMs,
          providerTimeoutMs,
          maxTokens,
          now,
          fetchImpl
        );
        runHitsList.push(escPass.parsed.semanticHits);
        const escAgg = aggregateVotedHits(runHitsList);
        mergedHits = mergeAndDedupeHits(detectorHits, escAgg.consensusHits);
        result = computeIetProbabilities({
          questionType: escPass.parsed.questionType,
          subject_area: escPass.parsed.subject_area,
          statements: escPass.parsed.statements,
          options: escPass.parsed.options,
          hits: mergedHits,
          unstableStatements: escAgg.unstableStatements,
        });
      } catch {
        // Non-fatal: keep first-pass result if escalation fails or times out.
      }
    }
  }

  return {
    result,
    modelUsed: lastPass.modelUsed,
    providerUsed: lastPass.providerUsed,
    usage: lastPass.usage,
  };
}
