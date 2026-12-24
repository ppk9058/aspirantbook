export interface ParsedRoseraBlock {
  isValid: boolean;
  type: string;
  level?: number;
  text?: string;
  items?: string[];
  code?: string;
  html?: string;
  isFullHtmlDocument?: boolean;
  isFallback: boolean;
}

export function isFullDocumentHtml(content?: string | null): boolean {
  if (!content) return false;
  return (
    content.includes("<!DOCTYPE") ||
    content.includes("<!doctype") ||
    content.includes("<html") ||
    content.includes("<body") ||
    content.includes("<script") ||
    content.includes("<style")
  );
}

/**
 * Normalizes schema-v1 Rosera blocks ({ t: "html", x: "..." }) and legacy
 * { type, ... } blocks into a single shape the mobile renderer understands.
 */
export function normalizeRoseraBlock(rawBlock: any): any {
  if (!rawBlock || typeof rawBlock !== "object") return rawBlock;
  if (typeof rawBlock.type === "string" && rawBlock.type.trim().length > 0) {
    return rawBlock;
  }

  const rawType = typeof rawBlock.t === "string" ? rawBlock.t.toLowerCase() : "";
  if (!rawType) return rawBlock;
  const value = rawBlock.x ?? rawBlock.content ?? rawBlock.text ?? "";

  switch (rawType) {
    case "html":
    case "rawhtml":
    case "embed":
      return {
        ...rawBlock,
        type: "html",
        html: typeof rawBlock.x === "string" ? rawBlock.x : typeof rawBlock.html === "string" ? rawBlock.html : String(value || ""),
      };
    case "h2":
      return { ...rawBlock, type: "heading", level: 2, text: String(value || "") };
    case "sub":
      return { ...rawBlock, type: "heading", level: 3, text: String(value || "") };
    case "p":
    case "paragraph":
      return { ...rawBlock, type: "paragraph", text: String(value || "") };
    case "code":
      return {
        ...rawBlock,
        type: "code",
        code: String(rawBlock.x ?? rawBlock.code ?? ""),
        language: rawBlock.lang || rawBlock.language,
      };
    case "callout": {
      const kind = String(rawBlock.k || rawBlock.calloutType || "info").toLowerCase();
      const calloutType = kind === "warning" ? "warning" : kind === "tip" ? "tip" : "info";
      return { ...rawBlock, type: "callout", calloutType, text: String(value || "") };
    }
    case "list":
      return { ...rawBlock, type: "list", items: Array.isArray(rawBlock.items) ? rawBlock.items : [] };
    case "quiz":
      return {
        ...rawBlock,
        type: "quiz",
        question: String(rawBlock.q || rawBlock.question || ""),
        options: Array.isArray(rawBlock.o) ? rawBlock.o : Array.isArray(rawBlock.options) ? rawBlock.options : [],
        correctOptionIndex:
          typeof rawBlock.a === "number"
            ? rawBlock.a
            : typeof rawBlock.correctIndex === "number"
            ? rawBlock.correctIndex
            : 0,
      };
    case "image":
      return {
        ...rawBlock,
        type: "image",
        url: rawBlock.src || rawBlock.url,
        caption: rawBlock.caption,
      };
    case "table":
      return {
        ...rawBlock,
        type: "table",
        headers: rawBlock.h || rawBlock.headers || [],
        rows: rawBlock.r || rawBlock.rows || [],
      };
    default:
      return {
        ...rawBlock,
        type: rawType,
        text: typeof rawBlock.x === "string" ? rawBlock.x : rawBlock.text,
      };
  }
}

export function parseRoseraBlock(block: any): ParsedRoseraBlock {
  if (!block || typeof block !== "object") {
    return { isValid: false, type: "malformed", isFallback: true, text: "" };
  }

  const normalized = normalizeRoseraBlock(block);
  const type = typeof normalized.type === "string" ? normalized.type.toLowerCase() : "unknown";

  switch (type) {
    case "heading": {
      const level =
        typeof normalized.level === "number" && normalized.level >= 1 && normalized.level <= 6
          ? normalized.level
          : 2;
      return {
        isValid: true,
        type: "heading",
        level,
        text: typeof normalized.text === "string" ? normalized.text : "",
        isFallback: false,
      };
    }

    case "paragraph": {
      return {
        isValid: true,
        type: "paragraph",
        text: typeof normalized.text === "string" ? normalized.text : "",
        isFallback: false,
      };
    }

    case "list": {
      const items = Array.isArray(normalized.items) ? normalized.items : [];
      return {
        isValid: true,
        type: "list",
        items,
        isFallback: false,
      };
    }

    case "callout": {
      return {
        isValid: true,
        type: "callout",
        text: typeof normalized.text === "string" ? normalized.text : "",
        isFallback: false,
      };
    }

    case "code": {
      return {
        isValid: true,
        type: "code",
        code: typeof normalized.code === "string" ? normalized.code : "",
        isFallback: false,
      };
    }

    case "html": {
      const html = typeof normalized.html === "string" ? normalized.html : "";
      return {
        isValid: true,
        type: "html",
        html,
        isFullHtmlDocument: isFullDocumentHtml(html),
        isFallback: false,
      };
    }

    default: {
      return {
        isValid: false,
        type,
        text: typeof normalized.text === "string" ? normalized.text : "",
        isFallback: true,
      };
    }
  }
}
