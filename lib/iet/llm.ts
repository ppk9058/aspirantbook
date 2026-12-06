/**
 * Multi-provider OpenAI-compatible LLM client for IET elimination.
 * Ordered fallback chain: Gemini (Google AI Studio), OpenRouter, Groq.
 * Uses plain fetch, per-provider timeout (default 25s), overall deadline (60s),
 * in-memory cooldowns, <think>...</think> stripping, Zod validation, and
 * 1 retry on invalid/inconsistent JSON per provider.
 *
 * IET_LLM_MOCK=1 is hard-disabled when NODE_ENV === "production".
 */
import { z } from "zod";
import type { ParsedMcq } from "./parser";
import { buildIetPrompts } from "./prompt";
import {
  postProcessResult,
  type IetEliminationResult,
  type IetPerOption,
} from "./format";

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

export const EliminationOptionSchema = z.object({
  option: z.enum(["a", "b", "c", "d"]),
  status: z.enum(["kept", "eliminated"]),
  reason: z.string().min(1),
  rule_id: z.string().nullable().optional(),
});

export const EliminationResultSchema = z.object({
  principle_used: z.array(z.string()).default([]),
  framing_note: z.string().default(""),
  per_option: z
    .array(EliminationOptionSchema)
    .length(4)
    .refine(
      (items) => new Set(items.map((item) => item.option)).size === 4,
      "per_option must contain each of options a, b, c, d exactly once"
    ),
  surviving_options: z.array(z.enum(["a", "b", "c", "d"])).optional().default([]),
  recommended_answer: z.enum(["a", "b", "c", "d"]).nullable(),
  confidence: z.enum(["high", "medium", "low"]),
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

export function parseAndValidateEliminationOutput(raw: string): EliminationResult {
  const jsonText = stripThinkAndExtractJson(raw);
  const parsed = JSON.parse(jsonText);

  if (parsed && typeof parsed === "object") {
    if (Array.isArray(parsed.per_option)) {
      parsed.per_option = parsed.per_option.map((item: any) => ({
        ...item,
        option:
          typeof item?.option === "string" ? item.option.trim().toLowerCase() : item?.option,
        status:
          typeof item?.status === "string" ? item.status.trim().toLowerCase() : item?.status,
        rule_id:
          typeof item?.rule_id === "string" && item.rule_id.trim()
            ? item.rule_id.trim()
            : null,
      }));
    }
    if (Array.isArray(parsed.surviving_options)) {
      parsed.surviving_options = parsed.surviving_options.map((option: any) =>
        typeof option === "string" ? option.trim().toLowerCase() : option
      );
    }
    if (typeof parsed.recommended_answer === "string") {
      const norm = parsed.recommended_answer.trim().toLowerCase();
      parsed.recommended_answer = norm === "null" || norm === "" ? null : norm;
    }
    if (typeof parsed.confidence === "string") {
      parsed.confidence = parsed.confidence.trim().toLowerCase();
    }
  }

  const validated = EliminationResultSchema.parse(parsed);

  const result: IetEliminationResult = {
    principle_used: validated.principle_used ?? [],
    framing_note: validated.framing_note ?? "",
    per_option: validated.per_option.map(
      (item): IetPerOption => ({
        option: item.option,
        status: item.status,
        reason: item.reason,
        rule_id: item.rule_id ?? null,
      })
    ),
    surviving_options: validated.surviving_options ?? [],
    recommended_answer: validated.recommended_answer,
    confidence: validated.confidence,
  };

  const processed = postProcessResult(result);
  if (
    processed.recommended_answer !== result.recommended_answer &&
    result.recommended_answer !== null
  ) {
    console.warn("iet: recommended_answer adjusted to match surviving options");
  }
  return processed;
}

function buildMockResult(mcq: ParsedMcq): EliminationResult {
  const nonce = process.env.IET_LLM_MOCK_NONCE?.trim();
  const nonceSuffix = nonce ? ` [${nonce}]` : "";
  const haystack = `${mcq.question} ${mcq.options.join(" ")}`.toLowerCase();

  // Fixture P1: the two numbered statements are descriptive and interdependent;
  // no rule separates them, so the "Both" option (C) is the sole survivor.
  if (
    haystack.includes("emergence of urban life") ||
    haystack.includes("transition to a money economy") ||
    haystack.includes("pali")
  ) {
    return {
      principle_used: ["IET-1: Soft / Indefinite Words", "IET-19: One Part False = All False"],
      framing_note: `Statements 1 and 2 are descriptive and not separable by an extreme word; they stand together.${nonceSuffix}`,
      per_option: [
        {
          option: "a",
          status: "eliminated",
          reason: "Omitting statement 2 is not supported by a named rule; both statements stand together.",
          rule_id: "IET-19",
        },
        {
          option: "b",
          status: "eliminated",
          reason: "Omitting statement 1 is not supported by a named rule; both statements stand together.",
          rule_id: "IET-19",
        },
        {
          option: "c",
          status: "kept",
          reason: "Both statements are linked by interdependence; neither is suspect under an extreme-word rule.",
          rule_id: null,
        },
        {
          option: "d",
          status: "eliminated",
          reason: "Denying both statements needs an extreme reading the text does not support.",
          rule_id: "IET-3",
        },
      ],
      surviving_options: ["c"],
      recommended_answer: "c",
      confidence: "medium",
    };
  }

  // Fixture P2/P7: "legally binding" is an unqualified absolute claim, so
  // statement 2 is suspect and every option carrying it (A, D) is eliminated.
  if (
    haystack.includes("ai impact") ||
    haystack.includes("legally binding") ||
    haystack.includes("1 and 2 only")
  ) {
    return {
      principle_used: ["IET-3: Extreme / Absolute Words", "IET-19: One Part False = All False"],
      framing_note: `The unqualified "legally binding" claim in statement 2 is an absolute assertion; options carrying it inherit the risk.${nonceSuffix}`,
      per_option: [
        {
          option: "a",
          status: "eliminated",
          reason: "Carries suspect statement 2; the absolute legally-binding wording is not rule-supported.",
          rule_id: "IET-3",
        },
        {
          option: "b",
          status: "kept",
          reason: "Contains statements 1 and 3 only; no named rule eliminates either statement.",
          rule_id: null,
        },
        {
          option: "c",
          status: "kept",
          reason: "Contains statement 3 only; no named rule eliminates it.",
          rule_id: null,
        },
        {
          option: "d",
          status: "eliminated",
          reason: "Contains suspect statement 2, so the whole combination inherits the IET-3 risk.",
          rule_id: "IET-19",
        },
      ],
      surviving_options: ["b", "c"],
      recommended_answer: null,
      confidence: "medium",
    };
  }

  return {
    principle_used: ["IET-3: Extreme / Absolute Words"],
    framing_note: `Option (a) uses restrictive framing; broad statements remain easier to defend.${nonceSuffix}`,
    per_option: [
      {
        option: "a",
        status: "eliminated",
        reason: "Absolute or restrictive phrasing is a classic trap under the extreme-word rule.",
        rule_id: "IET-3",
      },
      {
        option: "b",
        status: "kept",
        reason: "Broad, plausible phrasing; no named rule eliminates it.",
        rule_id: null,
      },
      {
        option: "c",
        status: "eliminated",
        reason: "Specific unverified wording is suspect under the modified-truth rule.",
        rule_id: "IET-6",
      },
      {
        option: "d",
        status: "eliminated",
        reason: "Extreme certainty markers tend to be incorrect.",
        rule_id: "IET-3",
      },
    ],
    surviving_options: ["b"],
    recommended_answer: "b",
    confidence: "medium",
  };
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
      // Any other 4xx (e.g. 400, 404)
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
      result: postProcessResult(buildMockResult(mcq)),
      modelUsed: `${model}-mock`,
      providerUsed: "mock",
    };
  }

  const now = options.now ?? Date.now;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const deadlineMs = now() + IET_CHAIN_DEADLINE_MS;
  const providerTimeoutMs = getIetProviderTimeoutMs();
  const maxTokens = getIetMaxTokens();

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

  const { systemPrompt, userPrompt } = buildIetPrompts(mcq);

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
        const validated = parseAndValidateEliminationOutput(outcome.content);
        console.info("iet-llm:", {
          provider: config.provider,
          model: config.model,
          attempt,
          status: outcome.status,
          latencyMs: outcome.latencyMs,
          outcome: "success",
        });
        return {
          result: validated,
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
