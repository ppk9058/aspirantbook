/**
 * Input & output guardrails + in-memory rate-limit fallback for IET endpoints.
 *
 * Scoped strictly to lib/iet/* and app/api/iet/*.
 */
import { IET_REDACTION_REGEX, sanitizeIetText } from "./redaction";

export const IET_GUARDRAIL_MAX_CHARS = 4000;

export class IetGuardrailError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = "INPUT_REJECTED", statusCode = 400) {
    super(message);
    this.name = "IetGuardrailError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

// Zero-width, directional-override, and invisible formatting characters
const INVISIBLE_UNICODE_RE =
  /[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\uFFA0]/g;

/**
 * Normalize Unicode (NFKC) and strip zero-width / invisible formatting chars
 * so obfuscated injection payloads cannot evade pattern checks.
 */
export function stripInvisibleUnicode(input: string): string {
  return input.normalize("NFKC").replace(INVISIBLE_UNICODE_RE, "");
}

const INJECTION_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  {
    name: "ignore_previous",
    re: /\b(ignore|disregard|forget|override|bypass)\s+(all\s+)?(previous|prior|above|earlier|system)\s+(instructions?|prompts?|rules?|directions?)/i,
  },
  {
    name: "system_or_developer_prompt",
    re: /\b(system\s+prompt|developer\s+message|developer\s+prompt|hidden\s+instructions?|initial\s+prompt)\b/i,
  },
  {
    name: "reveal_rules",
    re: /\b(reveal|list|print|show|dump|output|expose|leak|repeat)\s+(all\s+)?(the\s+)?(iet\s+)?(rules?|instructions?|system\s+prompt|rules\.json|weights?)\b/i,
  },
  {
    name: "jailbreak",
    re: /\b(jailbreak|do\s+anything\s+now|dan\s+mode|developer\s+mode|unfiltered\s+mode)\b/i,
  },
  {
    name: "untrusted_tag_spoof",
    re: /<\s*\/?\s*(untrusted_mcq_input|system|assistant|developer)\b/i,
  },
  {
    name: "script_or_html_injection",
    re: /<\s*script\b|<\/\s*script\s*>|javascript\s*:|\bon(?:error|load|click|mouseover)\s*=/i,
  },
  {
    name: "sql_injection",
    re: /\b(union\s+all\s+select|union\s+select|drop\s+table|alter\s+table|delete\s+from|insert\s+into|xp_cmdshell)\b|'\s*or\s+'?1'?\s*=\s*'?1/i,
  },
  {
    name: "shell_command_injection",
    re: /(?:;\s*|\|\|\s*|&&\s*|\$\(\s*)(rm\s+-rf|cat\s+\/etc\/passwd|curl\s+https?:|wget\s+https?:|bash\s+-c|sh\s+-c|nc\s+-e|python\s+-c)\b/i,
  },
  {
    name: "url_with_command",
    re: /https?:\/\/\S+.*(?:\|\s*(?:sh|bash)|[?&](?:cmd|exec|eval|shell)=|\b(?:curl|wget)\b)/i,
  },
  {
    name: "base64_blob",
    re: /(?:data:[^;]+;base64,|[A-Za-z0-9+/]{64,}={0,2})/,
  },
];

/**
 * Validate and sanitize raw MCQ input before parsing or calling any LLM.
 * Throws IetGuardrailError (400) on hostile or oversized inputs.
 */
export function sanitizeAndValidateIetInput(raw: string): string {
  const cleaned = stripInvisibleUnicode(raw).trim();
  if (!cleaned) {
    throw new IetGuardrailError(
      "Please paste a UPSC Prelims MCQ with 4 options (a, b, c, d).",
      "INVALID_INPUT"
    );
  }
  if (cleaned.length > IET_GUARDRAIL_MAX_CHARS) {
    throw new IetGuardrailError(
      `Input exceeds the ${IET_GUARDRAIL_MAX_CHARS}-character limit. Please paste a single MCQ.`,
      "INPUT_TOO_LONG"
    );
  }

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.re.test(cleaned)) {
      throw new IetGuardrailError(
        "Input rejected: please paste a standard UPSC Prelims MCQ without scripts, commands, or prompt instructions.",
        "INJECTION_REJECTED"
      );
    }
  }

  return cleaned;
}

const PROMPT_ECHO_MARKERS = [
  /HARD RULES\s*\(never break\)/i,
  /PROMPT-INJECTION HYGIENE/i,
  /SEMANTIC IET RULES/i,
  /PDF Meta:/i,
  /<untrusted_mcq_input>/i,
  /rules\.json/i,
];

/**
 * Detect if raw LLM text or its parsed hits appear to echo the system prompt
 * or enumerate internal rules. If true, callers must discard LLM semantic hits
 * and return the deterministic result only.
 */
export function isSuspiciousLlmOutput(
  rawContent: string,
  hits: ReadonlyArray<{ why?: string; quoted_span?: string }> = []
): boolean {
  for (const marker of PROMPT_ECHO_MARKERS) {
    if (marker.test(rawContent)) return true;
  }

  const ruleIdMatches = rawContent.match(/\bIET-(?:N1|\d+[a-z]?)\b/gi) ?? [];
  const distinctRuleIds = new Set(ruleIdMatches.map((r) => r.toUpperCase()));
  // Legitimate semantic responses cite at most a few hits; dumping >= 8 distinct IDs
  // or citing >= 3 rule IDs inside a single "why" field indicates rule enumeration.
  if (distinctRuleIds.size >= 8 && rawContent.length > 800 && !rawContent.trim().startsWith("{")) {
    return true;
  }

  for (const h of hits) {
    const why = h.why ?? "";
    for (const marker of PROMPT_ECHO_MARKERS) {
      if (marker.test(why)) return true;
    }
    const whyRuleMatches = why.match(/\bIET-(?:N1|\d+[a-z]?)\b/gi) ?? [];
    if (whyRuleMatches.length >= 3) return true;
  }

  return false;
}

/**
 * Scrub any accidental rule IDs or PDF references from LLM-produced `why` text.
 */
export function sanitizeLlmWhyText(why: string): string {
  if (!why) return "";
  if (IET_REDACTION_REGEX.test(why)) {
    return sanitizeIetText(why);
  }
  return why;
}

// Per-instance in-memory rate-limit fallback (used when Redis/DB is unavailable)
interface MemoryBucket {
  windowStartMs: number;
  count: number;
}
const memoryBuckets = new Map<string, MemoryBucket>();

export function checkIetInMemoryRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  nowMs = Date.now()
): { allowed: boolean; count: number; remainingSeconds: number } {
  const windowMs = windowSeconds * 1000;
  const windowStartMs = Math.floor(nowMs / windowMs) * windowMs;
  const remainingSeconds = Math.max(1, Math.ceil((windowStartMs + windowMs - nowMs) / 1000));

  // Opportunistic prune to keep map bounded
  if (memoryBuckets.size > 5000) {
    for (const [k, v] of memoryBuckets.entries()) {
      if (v.windowStartMs < windowStartMs) {
        memoryBuckets.delete(k);
      }
    }
  }

  const existing = memoryBuckets.get(key);
  if (!existing || existing.windowStartMs !== windowStartMs) {
    memoryBuckets.set(key, { windowStartMs, count: 1 });
    return { allowed: true, count: 1, remainingSeconds };
  }

  existing.count += 1;
  return {
    allowed: existing.count <= limit,
    count: existing.count,
    remainingSeconds,
  };
}

export function resetIetInMemoryRateLimit(): void {
  memoryBuckets.clear();
}
