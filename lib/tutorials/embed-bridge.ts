/**
 * Shared, idempotent embed bridge injector for standalone HTML tutorial modules.
 *
 * All HTML tutorials pass through `injectTutorialEmbedBridge()` at render time.
 * Stored database rows are never modified.
 *
 * Security invariants:
 * - Never weakens iframe `sandbox` (must remain `allow-scripts allow-popups`).
 * - Injects CSP `<meta>` with `connect-src 'none'`.
 * - Incoming `message` events are accepted strictly when `event.source === window.parent`.
 */

export const EMBED_BRIDGE_VERSION = "v2"

export const EMBED_CSP_CONTENT =
  "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://cdn.tailwindcss.com https://unpkg.com https://esm.sh https://aistudiocdn.com; style-src 'unsafe-inline' https://fonts.googleapis.com https://cdn.tailwindcss.com https://cdnjs.cloudflare.com; font-src 'self' data: https://fonts.gstatic.com https:; img-src 'self' data: https: blob:; connect-src 'none';"

export interface InjectBridgeOptions {
  isFixedScrollMode?: boolean
  includeCsp?: boolean
}

const AB_BRIDGE_MARKER_BLOCK_RE =
  /<!--\s*ab-bridge\s+start[^>]*-->[\s\S]*?<!--\s*ab-bridge\s+end\s*-->\s*/gi

const EMBED_STYLE_RESET_RE =
  /<style\b[^>]*id=["']rosera-embed-reset["'][^>]*>[\s\S]*?<\/style>\s*/gi

const AB_BRIDGE_STYLE_RE =
  /<style\b[^>]*id=["']ab-bridge-style["'][^>]*>[\s\S]*?<\/style>\s*/gi

const ROSERA_BRIDGE_SCRIPT_RE =
  /<script\b[^>]*id=["']rosera-embed-bridge["'][^>]*>[\s\S]*?<\/script>\s*/gi

const AB_BRIDGE_SCRIPT_RE =
  /<script\b[^>]*id=["']ab-bridge-script["'][^>]*>[\s\S]*?<\/script>\s*/gi

const OLD_INLINE_EMBED_BRIDGE_TAIL_RE =
  /\/\*\s*embed bridge[\s\S]*?(?=<\/script>)/gi

const OLD_STANDALONE_EMBED_BRIDGE_SCRIPT_RE =
  /<script\b[^>]*>\s*\/\*\s*embed bridge[\s\S]*?<\/script>\s*/gi

const INJECTED_CSP_META_RE =
  /<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*connect-src\s+'none'[^>]*>\s*/gi

/**
 * Strips any previously injected or legacy embedded bridge blocks so injection
 * is strictly idempotent and listeners/observers are never duplicated.
 */
export function stripExistingEmbedBridge(html: string): string {
  if (!html) return ""
  return html
    .replace(AB_BRIDGE_MARKER_BLOCK_RE, "")
    .replace(EMBED_STYLE_RESET_RE, "")
    .replace(AB_BRIDGE_STYLE_RE, "")
    .replace(ROSERA_BRIDGE_SCRIPT_RE, "")
    .replace(AB_BRIDGE_SCRIPT_RE, "")
    .replace(OLD_STANDALONE_EMBED_BRIDGE_SCRIPT_RE, "")
    .replace(OLD_INLINE_EMBED_BRIDGE_TAIL_RE, "")
    .replace(INJECTED_CSP_META_RE, "")
}

export function buildHeadInject(isFixedScrollMode: boolean, includeCsp: boolean): string {
  const cspTag = includeCsp
    ? `<meta http-equiv="Content-Security-Policy" content="${EMBED_CSP_CONTENT}">`
    : ""
  const resetStyle = !isFixedScrollMode
    ? '<style id="rosera-embed-reset">html,body{height:auto!important;min-height:0!important;overflow-y:hidden!important}header.standalone-header,nav.standalone-nav,aside.standalone-sidebar{display:none!important}</style>'
    : '<style id="rosera-embed-reset">header.standalone-header,nav.standalone-nav,aside.standalone-sidebar{display:none!important}</style>'
  const bridgeStyle =
    '<style id="ab-bridge-style">' +
    'html.ab-embedded [data-ab-nav],html.ab-embedded [data-ab-autonav],html.ab-embedded .standalone-header,html.ab-embedded .brand{display:none!important}' +
    'html.ab-embedded img,html.ab-embedded video,html.ab-embedded canvas{max-width:100%;height:auto}' +
    'html.ab-embedded svg{max-width:100%}' +
    'html[data-theme="sepia"]{--bg:#FAF6EE;--card:#FFFDF8;--ink:#2B251E;--mut:#6B5E4F;--line:#E6DCCB;--soft:#F3ECE0;color-scheme:light}' +
    'html[data-theme="dark"]{--bg:#0B1120;--card:#111827;--line:#1E293B;--soft:#1E293B;color-scheme:dark}' +
    '</style>'

  return `${cspTag}${resetStyle}${bridgeStyle}`
}

export function buildBridgeBlock(): string {
  return `<!-- ab-bridge start (${EMBED_BRIDGE_VERSION}) -->
<script id="ab-bridge-script">
(function(){
  if (window.__AB_BRIDGE_INSTALLED__) return;
  window.__AB_BRIDGE_INSTALLED__ = true;

  // In-memory storage shim for opaque-origin sandboxed iframes
  (function(){
    var mem = {};
    var shim = {
      getItem: function(k){ return mem[k] !== undefined ? mem[k] : null; },
      setItem: function(k, v){ mem[k] = String(v); },
      removeItem: function(k){ delete mem[k]; },
      clear: function(){ mem = {}; },
      key: function(i){ return Object.keys(mem)[i] || null; },
      get length(){ return Object.keys(mem).length; }
    };
    try {
      Object.defineProperty(window, 'localStorage', { configurable: true, get: function(){ return shim; } });
      Object.defineProperty(window, 'sessionStorage', { configurable: true, get: function(){ return shim; } });
    } catch (e) {
      try {
        window.localStorage = shim;
        window.sessionStorage = shim;
      } catch (e2) {}
    }
  })();

  window.__EMBED_MODE__ = true;

  var root = document.documentElement;
  var inFrame = window.parent !== window;
  var map = new Map();
  var lastSig = '';
  var timer = null;

  function post(msg){
    try {
      window.parent.postMessage(Object.assign({ source: 'aspirantbook-notes' }, msg), '*');
    } catch (e) {}
  }

  // Auto-height embeds render the whole document inside one tall iframe, where
  // native loading="lazy" images can stay unloaded because the iframe viewport
  // never scrolls. Inline/data URIs are already part of the document payload,
  // so eager-load every image in embedded modules.
  function eagerLoadImages(){
    try {
      var lazy = document.querySelectorAll('img[loading="lazy"]');
      for (var i = 0; i < lazy.length; i++) {
        var img = lazy[i];
        img.setAttribute('loading', 'eager');
        try { img.loading = 'eager'; } catch (e) {}
      }
    } catch (e) {}
  }

  function clean(s){
    return String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);
  }

  function shown(el){
    return !!(el && el.getClientRects && el.getClientRects().length > 0);
  }

  /* opt-in [data-ab-section] wins; else h2.sh[id]/h2[id]/h2 (+ nested h3[id] with level:3) in DOM order */
  function findSections(){
    var explicit = Array.prototype.slice.call(document.querySelectorAll('[data-ab-section]')).filter(shown);
    if (explicit.length >= 1) {
      return explicit.map(function(el){ return { el: el, level: 2 }; });
    }
    var h2s = Array.prototype.slice.call(document.querySelectorAll('h2.sh[id], h2[id], h2')).filter(shown);
    if (h2s.length >= 2) {
      var h3s = Array.prototype.slice.call(document.querySelectorAll('h3[id]')).filter(shown);
      var combined = h2s.map(function(el){ return { el: el, level: 2 }; }).concat(
        h3s.map(function(el){ return { el: el, level: 3 }; })
      );
      combined.sort(function(a, b){
        if (a.el === b.el) return 0;
        return (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
      });
      return combined;
    }
    var h3Only = Array.prototype.slice.call(document.querySelectorAll('h3')).filter(shown);
    if (h3Only.length >= 2) {
      return h3Only.map(function(el){ return { el: el, level: 3 }; });
    }
    return [];
  }

  function syncNavAndSections(force){
    map.clear();
    var entries = findSections();
    var els = entries.map(function(entry){ return entry.el; });
    /* hide the module's own sticky/fixed topic nav (links or buttons) only when at least 2 sections exist */
    if (els.length >= 2) {
      var navs = document.querySelectorAll('nav');
      for (var j = 0; j < navs.length; j++) {
        var n = navs[j];
        if (n.hasAttribute('data-ab-keep')) continue;
        var controls = Array.prototype.slice.call(n.querySelectorAll('a[href], button'));
        if (controls.length < 2) continue;
        var inPage = controls.every(function(x){
          if (x.tagName === 'BUTTON') return true;
          var href = x.getAttribute('href') || '';
          return href.charAt(0) === '#';
        });
        var pos = '';
        try { pos = getComputedStyle(n).position || ''; } catch (e) {}
        if (inPage && /sticky|fixed/.test(pos)) {
          n.setAttribute('data-ab-autonav', '');
        }
      }
    }

    var items = [];
    for (var k = 0; k < els.length && items.length < 30; k++) {
      var el = els[k];
      var label = (el.getAttribute('data-ab-label') || el.textContent || '')
        .replace(/\\s+/g, ' ')
        .trim()
        .slice(0, 80);
      if (!label) continue;
      var base = clean(el.id) || clean(label) || 'section';
      var id = base;
      var suffix = 2;
      while (map.has(id)) {
        id = base.slice(0, 60) + '-' + suffix++;
      }
      if (!el.id) el.id = id;
      map.set(id, el);
      items.push({
        id: id,
        label: label,
        level: entries[k].level,
        top: Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY))
      });
    }

    var sig = JSON.stringify(items);
    if (force || sig !== lastSig) {
      lastSig = sig;
      if (items.length > 0) {
        post({ type: 'sections', items: items });
      }
    }
  }

  function report(force){
    try {
      var h = Math.max(
        Math.ceil(root.getBoundingClientRect().height || 0),
        (document.body && document.body.scrollHeight) || 0,
        root.scrollHeight || 0
      );
      if (h > 50) {
        post({ type: 'height', height: h + 16 });
        // Legacy compatibility for older hosts
        window.parent.postMessage({ type: 'ROSERA_IFRAME_RESIZE', height: h + 16 }, '*');
      }
    } catch (e) {}
    syncNavAndSections(force);
  }

  function later(){
    eagerLoadImages();
    clearTimeout(timer);
    timer = setTimeout(function(){ report(false); }, 120);
  }

  window.addEventListener('message', function(e){
    var d = e.data;
    if (!inFrame || e.source !== window.parent || !d || typeof d !== 'object') return;
    if (d.type === 'ab-theme' && (d.theme === 'dark' || d.theme === 'sepia' || d.theme === 'light')) {
      root.setAttribute('data-theme', d.theme);
      root.classList.toggle('dark', d.theme === 'dark');
      root.classList.toggle('sepia', d.theme === 'sepia');
      root.style.colorScheme = d.theme === 'dark' ? 'dark' : 'light';
      return;
    }
    if (d.type === 'ab-host') {
      post({ type: 'ready' });
      report(true);
      return;
    }
    if (d.type === 'scroll-to-section' && typeof d.id === 'string') {
      var el = map.get(clean(d.id));
      if (!el && d.label && typeof d.label === 'string') {
        var needle = d.label.replace(/\\s+/g, ' ').trim().toLowerCase();
        map.forEach(function(candidate){
          if (!el && (candidate.textContent || '').replace(/\\s+/g, ' ').trim().toLowerCase() === needle) {
            el = candidate;
          }
        });
      }
      if (!el) return;
      var top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
      if (d.reply !== false) {
        post({ type: 'section-offset', id: clean(d.id), top: top });
      }
      if (root.scrollHeight > window.innerHeight + 8) {
        window.scrollTo(0, Math.max(0, top - 8));
      }
      el.setAttribute('tabindex', '-1');
      if (el.focus) el.focus({ preventScroll: true });
    }
  });

  if (!inFrame) return;
  root.classList.add('ab-embedded');
  eagerLoadImages();

  function start(){
    eagerLoadImages();
    try {
      if ('ResizeObserver' in window && document.body) {
        new ResizeObserver(later).observe(document.body);
      }
    } catch (e) {}
    try {
      if ('MutationObserver' in window && document.body) {
        new MutationObserver(later).observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true
        });
      }
    } catch (e) {}
    try {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function(){ report(true); });
      }
    } catch (e) {}
    try {
      document.addEventListener('load', function(ev){
        if (ev && ev.target && ev.target.tagName === 'IMG') later();
      }, true);
    } catch (e) {}
    report(true);
    post({ type: 'ready' });
  }

  if (document.readyState === 'complete') start();
  else {
    document.addEventListener('DOMContentLoaded', function(){ eagerLoadImages(); report(true); }, { once: true });
    window.addEventListener('load', start);
  }
  window.addEventListener('resize', later);
})();
</script>
<!-- ab-bridge end -->`
}

/**
 * Injects the generic AspirantBook embed bridge idempotently into any HTML module.
 */
export function injectTutorialEmbedBridge(
  html: string,
  options: InjectBridgeOptions = {}
): string {
  if (!html) return ""
  const isFixedScrollMode = Boolean(options.isFixedScrollMode)
  const includeCsp = options.includeCsp !== false

  let cleaned = stripExistingEmbedBridge(html)
  const headInject = buildHeadInject(isFixedScrollMode, includeCsp)
  const bridgeBlock = buildBridgeBlock()

  if (/<head[^>]*>/i.test(cleaned)) {
    cleaned = cleaned.replace(/<head[^>]*>/i, (m) => `${m}${headInject}`)
  } else if (/<html[^>]*>/i.test(cleaned)) {
    cleaned = cleaned.replace(/<html[^>]*>/i, (m) => `${m}<head>${headInject}</head>`)
  } else {
    cleaned = `<head>${headInject}</head>${cleaned}`
  }

  if (/<\/body>/i.test(cleaned)) {
    cleaned = cleaned.replace(/<\/body>/i, (m) => `${bridgeBlock}\n${m}`)
  } else {
    cleaned = `${cleaned}\n${bridgeBlock}`
  }

  return cleaned
}
