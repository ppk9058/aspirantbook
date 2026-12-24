# AspirantBook Tutorial Module Protocol

Standalone interactive HTML modules are embedded in AspirantBook inside a sandboxed `<iframe>` (`sandbox="allow-scripts allow-popups"`, **no** `allow-same-origin`) with a strict Content Security Policy. Because the iframe runs on an opaque origin, all communication uses `window.postMessage`.

The host validates `event.source === iframe.contentWindow` for every incoming message.

---

## Module → Host Messages

Every message from the module must include `source: "aspirantbook-notes"`.

### `ready`
Sent once the module DOM and initial scripts have loaded. The host responds with `ab-theme` and `ab-host`.

```js
window.parent.postMessage({ source: "aspirantbook-notes", type: "ready" }, "*");
```

### `height`
Reports the full scrollable content height in CSS pixels. The host clamps values to `[380, 100000]`, ignores changes smaller than `10px`, throttles updates with `requestAnimationFrame`, and pauses updates for 2 seconds if more than 6 small (`< 40px`) updates fire within 2 seconds.

```js
function reportHeight() {
  const h = Math.max(
    document.documentElement.scrollHeight,
    document.body.scrollHeight
  );
  window.parent.postMessage(
    { source: "aspirantbook-notes", type: "height", height: h },
    "*"
  );
}
```

> **Legacy compatibility:** The host still accepts `{ type: "ROSERA_IFRAME_RESIZE", height: number }` from older modules.

### `sections` (optional)
Declares navigable top-level sections inside the module. The host renders a sticky horizontal pill bar under the tutorial sub-header and maps `#id` URL hashes to section offsets.

```js
window.parent.postMessage(
  {
    source: "aspirantbook-notes",
    type: "sections",
    items: [
      { id: "timeline", label: "Timeline", top: 140 },
      { id: "kalinga", label: "Kalinga War", top: 1820 },
      { id: "quiz", label: "Practice Quiz", top: 4120 }
    ]
  },
  "*"
);
```

Each item requires `{ id: string, label: string, top: number }`, where `top` is the element's pixel offset from the top of the iframe document.

Validation & limits enforced by the host (`components/editor/RoseraRenderer.tsx`):
- `id`: sanitized to lowercase `[a-z0-9-]` (max `64` chars); duplicates and empties are dropped.
- `label`: normalized plain text, truncated to `80` chars, rendered strictly as JSX text (never HTML).
- `top`: must be a finite number; clamped to `>= 0` and rounded.
- Max count: `30` sections (`MAX_SECTIONS_COUNT`).
- Deep linking & scroll spy: clicking a pill updates the host URL hash to `#<sanitized-id>` and scrolls to `iframeTop + top - 148`; loading `/tutorials/<slug>#<id>` jumps to that offset. If a module sends no `sections` message, the host falls back to server-extracted `h2`/`h3` headings and sends `scroll-to-section` on click.

#### Copy-paste JS snippet for modules

```html
<script>
  (function () {
    function slugify(text, fallbackIndex) {
      var slug = String(text || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 64);
      return slug || ("section-" + fallbackIndex);
    }

    function sendSections() {
      var seen = {};
      var headings = document.querySelectorAll("h2");
      var items = [];
      for (var i = 0; i < headings.length && items.length < 30; i++) {
        var el = headings[i];
        var label = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
        if (!label) continue;
        var id = slugify(el.id || label, i + 1);
        if (seen[id]) id = id + "-" + (i + 1);
        seen[id] = true;
        if (!el.id) el.id = id;
        var rect = el.getBoundingClientRect();
        items.push({
          id: id,
          label: label,
          top: Math.max(0, Math.round(rect.top + window.scrollY))
        });
      }
      window.parent.postMessage(
        { source: "aspirantbook-notes", type: "sections", items: items },
        "*"
      );
    }

    window.addEventListener("load", function () {
      sendSections();
      setTimeout(sendSections, 400);
    });
    window.addEventListener("resize", sendSections);
  })();
</script>
```

#### Handling `scroll-to-section` inside a module

```js
window.addEventListener("message", function (event) {
  if (event.data?.type === "scroll-to-section" && typeof event.data.id === "string") {
    var safeId = event.data.id.toLowerCase().replace(/[^a-z0-9-]/g, "");
    var target = safeId ? document.getElementById(safeId) : null;
    if (target) {
      var top = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY));
      window.parent.postMessage(
        { source: "aspirantbook-notes", type: "section-offset", id: safeId, top: top },
        "*"
      );
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
});
```

#### Hiding standalone topic navigation when embedded

The host sets `window.__EMBED_MODE__ = true` and hides `header.standalone-header`, `nav.standalone-nav`, and `aside.standalone-sidebar` automatically. Modules can also guard their own navigation:

```js
if (window.__EMBED_MODE__ || window.parent !== window) {
  document.documentElement.classList.add("is-embedded");
}
```
```css
.is-embedded .topic-nav,
.is-embedded .standalone-header {
  display: none !important;
}
```

### `progress` (optional)
Reports reading or completion progress normalized to `[0, 1]`. When provided, the host prefers this value over scroll-position estimation.

```js
window.parent.postMessage(
  { source: "aspirantbook-notes", type: "progress", value: 0.65 },
  "*"
);
```

---

## Host → Module Messages

Because `srcDoc` runs on an opaque origin, the host posts messages with `targetOrigin: "*"` only to its own `iframe.contentWindow`.

### `ab-theme`
Sent on `ready`, on iframe load, and whenever the user toggles light/dark mode.

```js
{ type: "ab-theme", theme: "light" | "dark" }
```

Modules should respond by updating their root theme state:

```js
window.addEventListener("message", (event) => {
  if (event.data?.type === "ab-theme") {
    const theme = event.data.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }
});
```

### `ab-host`
Describes the host chrome environment and safe-area offsets in pixels.

```js
{
  type: "ab-host",
  embedded: true,
  safeTop: 48,
  safeBottom: 77
}
```

---

## Automatic Render-Time Injection (`ab-bridge` v2)

All full-HTML tutorial modules pass through `injectTutorialEmbedBridge()` in `lib/tutorials/embed-bridge.ts` at render time (called by `RoseraHtmlBlock` in `components/editor/RoseraRenderer.tsx`). Stored database rows are never modified and authors do **not** need to paste the bridge manually.

The injector is **idempotent**: it strips any prior `<!-- ab-bridge start --> ... <!-- ab-bridge end -->` block, `#rosera-embed-reset`, `#ab-bridge-style`, `#rosera-embed-bridge`, `#ab-bridge-script`, and older inline `/* embed bridge` `<script>` blocks before injecting the current `v2` bridge, and guards runtime execution with `window.__AB_BRIDGE_INSTALLED__`.

What the injected bridge does automatically:
1. Injects a Content Security Policy `<meta>` tag (`connect-src 'none'`, no `allow-same-origin` on `sandbox`).
2. Installs an in-memory `localStorage` / `sessionStorage` shim for opaque-origin iframes.
3. Validates every incoming `postMessage` against `event.source === window.parent`.
4. Reports `ready`, `height` (plus legacy `ROSERA_IFRAME_RESIZE`), and `sections` (`[data-ab-section]` → `h2` → `h3`, up to 30 items, `>= 2` required for `h2`/`h3`).
5. Handles `ab-theme`, `ab-host` (re-posts `ready` + height + sections), and `scroll-to-section` (focuses target with `tabindex="-1"`, `preventScroll: true`, scrolls inside the frame only when `scrollHeight > innerHeight + 8`).
6. Adds `html.ab-embedded` and marks sticky/fixed in-page topic `<nav>` elements (2+ `#hash` links or `<button>`s) with `data-ab-autonav` to hide them **only when at least 2 sections exist**. Add `data-ab-keep` to any `<nav>` to opt out. Other tabs and controls are untouched.
7. Modules containing `100vh`, `100dvh`, `h-screen`, or `min-h-screen` stay in fixed-height mode by default and receive a small corner toggle (`Auto-expand` / `Fixed view`).

---

## Security Constraints

- Never rely on cookies, parent DOM access, or `fetch()` (`connect-src 'none'`).
- Do not assume `localStorage` persists across reloads inside the sandbox.
- Only emit valid JSON-serializable payloads.
