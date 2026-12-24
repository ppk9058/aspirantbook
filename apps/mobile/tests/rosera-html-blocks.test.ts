import assert from "node:assert/strict";
import { test, describe } from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  isFullDocumentHtml,
  normalizeRoseraBlock,
  parseRoseraBlock,
} from "../src/lib/rosera-parser";
import { extractReadableHtml } from "../src/lib/html-fallback";
import { prepareHtmlForWebView } from "../src/lib/html-webview";

describe("Schema-v1 HTML block support on mobile", () => {
  test("normalizes schema-v1 { t: 'html', x } blocks", () => {
    const html = "<!doctype html><html><body><h1>Bihar</h1><script>window.x=1</script></body></html>";
    const normalized = normalizeRoseraBlock({ t: "html", bid: "b1", x: html });
    assert.equal(normalized.type, "html");
    assert.equal(normalized.html, html);

    const parsed = parseRoseraBlock({ t: "html", bid: "b1", x: html });
    assert.equal(parsed.isValid, true);
    assert.equal(parsed.isFallback, false);
    assert.equal(parsed.type, "html");
    assert.equal(parsed.html, html);
    assert.equal(parsed.isFullHtmlDocument, true);
    assert.equal(isFullDocumentHtml(html), true);
  });

  test("normalizes other schema-v1 block types", () => {
    assert.deepEqual(
      { type: normalizeRoseraBlock({ t: "p", x: "Hello" }).type, text: normalizeRoseraBlock({ t: "p", x: "Hello" }).text },
      { type: "paragraph", text: "Hello" }
    );
    const heading = normalizeRoseraBlock({ t: "h2", x: "Title" });
    assert.equal(heading.type, "heading");
    assert.equal(heading.level, 2);
    const quiz = normalizeRoseraBlock({ t: "quiz", q: "Q?", o: ["A", "B"], a: 1 });
    assert.equal(quiz.type, "quiz");
    assert.deepEqual(quiz.options, ["A", "B"]);
    assert.equal(quiz.correctOptionIndex, 1);
  });

  test("extracts safe readable fallback from imported HTML without scripts/styles", () => {
    const html =
      '<!doctype html><html><head><title>Bihar: Revolt to Republic</title>' +
      '<meta name="claude:search" content="Interactive study page on Bihar"></head>' +
      '<body><nav><a href="#time">Timeline</a></nav><header><h1>Bihar: revolt to republic</h1>' +
      '<p>Slide through the years, tap, match, sort and test yourself.</p></header>' +
      '<script>const secret = "should not leak";</script>' +
      '<style>.x{color:red}</style></body></html>';

    const readable = extractReadableHtml(html);
    assert.equal(readable.title, "Bihar: Revolt to Republic");
    assert.equal(readable.description, "Interactive study page on Bihar");
    assert.equal(readable.hasScripts, true);
    const text = JSON.stringify(readable.blocks);
    assert.ok(text.includes("Slide through the years"));
    assert.ok(!text.includes("should not leak"));
    assert.ok(!text.includes("Timeline"));
    assert.ok(!text.includes("color:red"));
  });

  test("lesson screen renders an html case with safe native fallback and web link", () => {
    const source = readFileSync(
      join(__dirname, "../src/app/tutorials/[slug]/[lessonId].tsx"),
      "utf8"
    );
    assert.ok(source.includes("case 'html'"), "Lesson screen must handle html blocks");
    assert.ok(source.includes("normalizeRoseraBlock"), "Lesson screen must normalize schema-v1 blocks");
    assert.ok(source.includes("extractReadableHtml"), "Lesson screen must extract readable fallback");
    assert.ok(source.includes("openWebUrl"), "Lesson screen must offer web fallback for interactive modules");
  });

  test("shared mobile RoseraRenderer supports schema-v1 html blocks safely", () => {
    const source = readFileSync(
      join(__dirname, "../src/components/common/RoseraRenderer.tsx"),
      "utf8"
    );
    assert.ok(source.includes("normalizeRoseraBlock"), "Renderer must normalize schema-v1 blocks");
    assert.ok(source.includes('case "html"'), "Renderer must handle html blocks");
    assert.ok(source.includes("extractReadableHtml"), "Renderer must not dump raw HTML/scripts");
  });

  test("prepareHtmlForWebView injects mobile viewport meta when missing and wraps fragments", () => {
    const docNoViewport = "<!doctype html><html><head><title>Test</title></head><body><h1>Hi</h1></body></html>";
    const preparedDoc = prepareHtmlForWebView(docNoViewport);
    assert.ok(preparedDoc.includes('name="viewport"'), "Full doc without viewport must get viewport meta");
    assert.ok(preparedDoc.includes("<title>Test</title>"), "Full doc markup must be preserved");

    const docWithViewport =
      '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><h1>Hi</h1></body></html>';
    assert.equal(prepareHtmlForWebView(docWithViewport), docWithViewport);

    const fragment = "<h2>Summary</h2><p>Body</p>";
    const preparedFragment = prepareHtmlForWebView(fragment);
    assert.ok(preparedFragment.startsWith("<!doctype html>"), "Fragment must be wrapped in a document");
    assert.ok(preparedFragment.includes('name="viewport"'), "Wrapped fragment must include viewport meta");
    assert.ok(preparedFragment.includes(fragment), "Fragment HTML must be preserved");
  });

  test("SandboxedHtmlWebView keeps native sandbox restrictions and lesson screen wires it", () => {
    const webViewSource = readFileSync(
      join(__dirname, "../src/components/common/SandboxedHtmlWebView.tsx"),
      "utf8"
    );
    assert.ok(webViewSource.includes("domStorageEnabled={false}"));
    assert.ok(webViewSource.includes("allowFileAccess={false}"));
    assert.ok(webViewSource.includes("allowFileAccessFromFileURLs={false}"));
    assert.ok(webViewSource.includes("allowUniversalAccessFromFileURLs={false}"));
    assert.ok(webViewSource.includes("javaScriptCanOpenWindowsAutomatically={false}"));
    assert.ok(webViewSource.includes("setSupportMultipleWindows={false}"));
    assert.ok(webViewSource.includes('mixedContentMode="never"'));
    assert.ok(webViewSource.includes("onShouldStartLoadWithRequest={handleShouldStartLoad}"));

    const lessonSource = readFileSync(
      join(__dirname, "../src/app/tutorials/[slug]/[lessonId].tsx"),
      "utf8"
    );
    assert.ok(lessonSource.includes("SandboxedHtmlWebView"), "Lesson screen must render SandboxedHtmlWebView");
  });
});
