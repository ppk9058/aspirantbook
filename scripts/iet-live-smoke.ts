/**
 * scripts/iet-live-smoke.ts
 *
 * MANUAL, ONE-OFF live smoke test for the IET multi-provider integration.
 * It is NOT part of any test suite, CI job, or production build.
 * Only execute it by hand after exporting real credentials:
 *
 *   npx tsx scripts/iet-live-smoke.ts --provider gemini
 *   npx tsx scripts/iet-live-smoke.ts --provider openrouter
 *   npx tsx scripts/iet-live-smoke.ts --provider groq
 *   npx tsx scripts/iet-live-smoke.ts --chain
 *
 * Never prints API keys, raw responses, or provider error bodies.
 */
import {
  getIetProviderConfig,
  getIetProviderOrder,
  IetLlmError,
  isIetMockEnabled,
  runIetElimination,
  type IetProviderName,
} from "../lib/iet/llm";
import { parseQuestionText } from "../lib/iet/parser";

const FIXED_MCQ = `With reference to Indian Polity, consider the following statements:
(a) The Rajya Sabha is a permanent house and cannot be dissolved.
(b) The Lok Sabha is elected for a term of five years.
(c) The President is the head of the government.
(d) The Vice-President is elected by both houses of Parliament.`;

function parseArgs(argv: string[]): {
  provider?: IetProviderName;
  chain: boolean;
} {
  let provider: IetProviderName | undefined;
  let chain = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--chain") {
      chain = true;
    } else if (arg === "--provider") {
      const val = argv[i + 1]?.trim().toLowerCase();
      i++;
      if (val !== "gemini" && val !== "openrouter" && val !== "groq") {
        console.error("REFUSED: --provider must be one of gemini, openrouter, groq.");
        process.exit(1);
      }
      provider = val;
    } else if (arg.startsWith("--provider=")) {
      const val = arg.slice("--provider=".length).trim().toLowerCase();
      if (val !== "gemini" && val !== "openrouter" && val !== "groq") {
        console.error("REFUSED: --provider must be one of gemini, openrouter, groq.");
        process.exit(1);
      }
      provider = val;
    }
  }

  if (provider && chain) {
    console.error("REFUSED: specify either --provider <name> or --chain, not both.");
    process.exit(1);
  }

  return { provider, chain: chain || !provider };
}

async function main(): Promise<void> {
  if (isIetMockEnabled()) {
    console.error(
      "REFUSED: IET_LLM_MOCK=1 is set; a mock result would not prove the live integration. Unset it first."
    );
    process.exit(1);
  }

  const { provider } = parseArgs(process.argv.slice(2));

  if (provider) {
    const cfg = getIetProviderConfig(provider);
    if (!cfg) {
      console.error(
        `REFUSED: missing credentials (or model for openrouter) for provider "${provider}".`
      );
      process.exit(1);
    }
  } else {
    const configured = getIetProviderOrder().filter((p) => getIetProviderConfig(p) !== null);
    if (configured.length === 0) {
      console.error("REFUSED: no provider credentials are set for --chain.");
      process.exit(1);
    }
  }

  const mcq = parseQuestionText(FIXED_MCQ);
  const startedAt = Date.now();

  try {
    const output = await runIetElimination(mcq, provider ? { provider } : {});
    const latencyMs = Date.now() - startedAt;
    const eliminated = output.result.per_option.filter(
      (item) => item.status === "eliminated"
    ).length;

    console.log(`provider: ${output.providerUsed ?? provider ?? "unknown"}`);
    console.log(`model: ${output.modelUsed}`);
    console.log(`latency_ms: ${latencyMs}`);
    if (output.usage) {
      console.log(
        `token_usage: prompt=${output.usage.prompt_tokens ?? "n/a"} completion=${
          output.usage.completion_tokens ?? "n/a"
        } total=${output.usage.total_tokens ?? "n/a"}`
      );
    } else {
      console.log("token_usage: not returned by provider");
    }
    console.log("json_validated: true");
    console.log(`eliminated_count: ${eliminated}`);
    console.log(`recommended_option: ${output.result.recommended_answer ?? "none"}`);
    console.log(
      `first_surviving_option: ${
        output.result.per_option.find((item) => item.status === "kept")?.option ?? "none"
      }`
    );
  } catch (err) {
    console.log(`provider: ${provider ?? "chain"}`);
    console.log(`http_status: ${err instanceof IetLlmError ? err.statusCode : "n/a"}`);
    console.log(`error_class: ${err instanceof Error ? err.name : "Error"}`);
    process.exit(1);
  }
}

void main();
