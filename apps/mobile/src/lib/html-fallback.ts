import { isFullDocumentHtml } from "./rosera-parser";

export interface ReadableHtmlBlock {
  type: "heading" | "paragraph" | "list";
  level?: number;
  text?: string;
  items?: string[];
}

export interface ReadableHtml {
  title?: string;
  description?: string;
  hasScripts: boolean;
  blocks: ReadableHtmlBlock[];
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

export function decodeHtmlEntities(input: string): string {
  return String(input || "").replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity) => {
    const key = String(entity).toLowerCase();
    if (key.startsWith("#x")) {
      const code = parseInt(key.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    if (key.startsWith("#")) {
      const code = parseInt(key.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[key] ?? match;
  });
}

function stripTags(input: string): string {
  return decodeHtmlEntities(
    String(input || "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

function extractMetaContent(html: string, names: string[]): string | undefined {
  for (const name of names) {
    const pattern = new RegExp(
      `<meta[^>]+(?:name|property)=["']${name}["'][^>]*content=["']([^"']+)["']`,
      "i"
    );
    const reverse = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]*(?:name|property)=["']${name}["']`,
      "i"
    );
    const match = html.match(pattern) || html.match(reverse);
    if (match?.[1]) {
      const cleaned = decodeHtmlEntities(match[1]).trim();
      if (cleaned) return cleaned;
    }
  }
  return undefined;
}

/**
 * Extracts a safe, readable native fallback from an imported HTML module.
 * Scripts, styles, SVGs and nav chrome are removed. For JS-generated interactive
 * pages (like the Bihar tutorial) the static intro is shown along with a link
 * to open the full interactive module in the web browser.
 */
export function extractReadableHtml(html: string): ReadableHtml {
  const source = typeof html === "string" ? html : "";
  const hasScripts = /<script[\s>]/i.test(source);

  const titleMatch = source.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch?.[1] ? stripTags(titleMatch[1]) : undefined;
  const description = extractMetaContent(source, [
    "description",
    "og:description",
    "claude:search",
    "twitter:description",
  ]);

  const withoutHead = source
    .replace(/<head[\s>][\s\S]*?<\/head>/gi, " ")
    .replace(/<script[\s>][\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s>][\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s>][\s\S]*?<\/svg>/gi, " ")
    .replace(/<nav[\s>][\s\S]*?<\/nav>/gi, " ");

  const blocks: ReadableHtmlBlock[] = [];
  const seen = new Set<string>();
  const pushText = (type: "heading" | "paragraph", text: string, level?: number) => {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean || clean.length < 2) return;
    if (clean.includes("${") || clean.includes("=>")) return;
    const k = `${type}:${level || ""}:${clean}`;
    if (seen.has(k)) return;
    seen.add(k);
    blocks.push(level ? { type, level, text: clean } : { type, text: clean });
  };

  const elementRegex = /<(h[1-4]|p|li)[^>]*>([\s\S]*?)<\/\1>/gi;
  let elementMatch: RegExpExecArray | null;
  while ((elementMatch = elementRegex.exec(withoutHead)) !== null) {
    const tag = elementMatch[1].toLowerCase();
    const text = stripTags(elementMatch[2]);
    if (!text) continue;
    if (tag.startsWith("h")) {
      pushText("heading", text, Number(tag.slice(1)) || 2);
    } else if (tag === "li") {
      const last = blocks[blocks.length - 1];
      if (last?.type === "list") {
        last.items = [...(last.items || []), text];
      } else {
        blocks.push({ type: "list", items: [text] });
      }
    } else {
      pushText("paragraph", text);
    }
  }

  if (blocks.length === 0) {
    const plain = stripTags(withoutHead);
    if (plain) {
      plain
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 1)
        .slice(0, 20)
        .forEach((line) => pushText("paragraph", line));
    }
  }

  return { title, description, hasScripts, blocks };
}

export function isRenderableFullHtml(html?: string | null): boolean {
  return isFullDocumentHtml(html);
}
