import { isFullDocumentHtml } from "./rosera-parser";

const VIEWPORT_META =
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />';

const FRAGMENT_STYLES = `
html, body { margin: 0; padding: 0; background: transparent; color-scheme: light dark; }
body {
  padding: 16px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
img, svg, video, canvas { max-width: 100%; height: auto; }
pre, table { max-width: 100%; overflow-x: auto; }
`;

/**
 * Prepares imported tutorial HTML for a native WebView.
 *
 * Full documents keep their authored markup and scripts. We only add a mobile
 * viewport meta tag when one is missing. Fragment HTML is wrapped in a minimal
 * responsive document so it cannot render cramped on a phone.
 */
export function prepareHtmlForWebView(html: string): string {
  const source = typeof html === "string" ? html.trim() : "";
  if (!source) return "";

  const hasViewportMeta = /<meta[^>]+name=["']viewport["']/i.test(source);

  if (isFullDocumentHtml(source)) {
    if (hasViewportMeta) return source;
    if (/<head[^>]*>/i.test(source)) {
      return source.replace(/<head([^>]*)>/i, `<head$1>${VIEWPORT_META}`);
    }
    if (/<html[^>]*>/i.test(source)) {
      return source.replace(/<html([^>]*)>/i, `<html$1><head>${VIEWPORT_META}</head>`);
    }
    return `<!doctype html><html><head>${VIEWPORT_META}</head><body>${source}</body></html>`;
  }

  return `<!doctype html><html><head><meta charset="utf-8" />${VIEWPORT_META}<style>${FRAGMENT_STYLES}</style></head><body>${source}</body></html>`;
}
