import test from "node:test"
import assert from "node:assert/strict"
import { injectTutorialEmbedBridge, stripExistingEmbedBridge } from "../../lib/tutorials/embed-bridge"
import { chunkContent } from "../../lib/authwall/chunker"

function countOccurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1
}

test("fixture: no bridge injects CSP, reset style, bridge style, and v2 script once", () => {
  const html = "<!doctype html><html><head><title>Plain</title></head><body><h2>One</h2><h2>Two</h2></body></html>"
  const out = injectTutorialEmbedBridge(html)

  assert.equal(countOccurrences(out, "<!-- ab-bridge start (v2) -->"), 1)
  assert.equal(countOccurrences(out, 'id="ab-bridge-script"'), 1)
  assert.equal(countOccurrences(out, 'id="ab-bridge-style"'), 1)
  assert.equal(countOccurrences(out, 'http-equiv="Content-Security-Policy"'), 1)
  assert.match(out, /connect-src 'none'/)
  assert.match(out, /e\.source !== window\.parent/)
  assert.match(out, /window\.__AB_BRIDGE_INSTALLED__/)
})

test("fixture: idempotency — injecting twice never duplicates bridge or CSP", () => {
  const html = "<!doctype html><html><head></head><body><h2>One</h2><h2>Two</h2></body></html>"
  const once = injectTutorialEmbedBridge(html)
  const twice = injectTutorialEmbedBridge(once)

  assert.equal(countOccurrences(twice, "<!-- ab-bridge start"), 1)
  assert.equal(countOccurrences(twice, 'id="ab-bridge-script"'), 1)
  assert.equal(countOccurrences(twice, 'id="rosera-embed-reset"'), 1)
  assert.equal(countOccurrences(twice, 'http-equiv="Content-Security-Policy"'), 1)
})

test("fixture: old bridge (/* embed bridge block + ab-bridge markers + rosera-embed-bridge) is stripped cleanly", () => {
  const html = `<!doctype html><html><head>
    <style id="rosera-embed-reset">body{height:auto}</style>
    <script id="rosera-embed-bridge">window.parent.postMessage({type:'ROSERA_IFRAME_RESIZE',height:100},'*');</script>
    <script>/* embed bridge v1 */ window.addEventListener('message', function(){});</script>
  </head><body>
    <p>Content</p>
    <script>window.__USER_APP__ = true;</script>
    <!-- ab-bridge start (v1) --><script>console.log('old');</script><!-- ab-bridge end -->
  </body></html>`

  const out = injectTutorialEmbedBridge(html)
  assert.equal(countOccurrences(out, "<!-- ab-bridge start"), 1)
  assert.equal(countOccurrences(out, 'id="ab-bridge-script"'), 1)
  assert.equal(out.includes("embed bridge v1"), false)
  assert.equal(out.includes('id="rosera-embed-bridge"'), false)
  assert.equal(out.includes("console.log('old')"), false)
  // Non-bridge author scripts must be preserved intact
  assert.equal(out.includes("window.__USER_APP__ = true;"), true)
})

test("bridge script syntax is valid JS", () => {
  const html = injectTutorialEmbedBridge("<!doctype html><html><head></head><body><p>Hi</p></body></html>")
  const match = html.match(/<script id="ab-bridge-script">([\s\S]*?)<\/script>/)
  assert.ok(match, "bridge script tag missing")
  assert.doesNotThrow(() => new Function(match[1]))
})

test("stripExistingEmbedBridge keeps unrelated scripts and markup untouched", () => {
  const html = `<!doctype html><html><body><h2>Sec</h2><script>console.log("keep me");</script></body></html>`
  assert.equal(stripExistingEmbedBridge(html), html)
})

test("auto-expand bridge disables internal iframe vertical scroll and adds +16px buffer", () => {
  const html = "<!doctype html><html><head></head><body><h2>One</h2><h2>Two</h2></body></html>"
  const auto = injectTutorialEmbedBridge(html, { isFixedScrollMode: false })
  assert.match(auto, /overflow-y:hidden!important/)
  assert.match(auto, /height:\s*h\s*\+\s*16/)

  const fixed = injectTutorialEmbedBridge(html, { isFixedScrollMode: true })
  assert.equal(/overflow-y:hidden!important/.test(fixed), false)
})

test("chunkContent preserves standalone HTML documents as one intact atomic block", () => {
  const html = `<!doctype html><html><head><title>Test</title></head><body><section><h2>One</h2></section><section><h2>Two</h2></section><script>window.rendered = true;</script></body></html>`
  const blocks = chunkContent(html)
  assert.equal(blocks.length, 1)
  assert.equal(blocks[0], html)
  assert.ok(blocks[0].includes("<script>window.rendered = true;</script>"))
})

test("stripExistingEmbedBridge preserves author JS when old /* embed bridge is appended inside same <script>", () => {
  const html = `<!doctype html><html><head></head><body><svg id="hsvg"></svg><script>
function hero(){ document.getElementById("hsvg").innerHTML = "<rect/>"; }
hero();
/* embed bridge: tells a host page the content height, and accepts a theme message */
(function(){ var inFrame = window.parent !== window; })();
</script></body></html>`
  const out = injectTutorialEmbedBridge(html)
  assert.ok(out.includes('function hero()'), "Author hero() function MUST be preserved")
  assert.ok(out.includes("hero();"), "Author hero() call MUST be preserved")
  assert.equal(out.includes("/* embed bridge:"), false, "Old inline bridge comment should be stripped")
  assert.equal(countOccurrences(out, "<!-- ab-bridge start (v2) -->"), 1)
  const scripts = [...out.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  assert.equal(scripts.length, 2, "Both author script and v2 bridge script must remain")
  scripts.forEach((m) => assert.doesNotThrow(() => new Function(m[1])))
})

test("bridge preserves $ / $$ / $& tokens in author scripts and includes late height listeners", () => {
  const html = `<!doctype html><html><head></head><body><h2>No Id One</h2><h2>No Id Two</h2><script>const $ = s => document.querySelector(s); const $$ = s => [...document.querySelectorAll(s)]; const token = "$& $' $1 $$";</script></body></html>`
  const out = injectTutorialEmbedBridge(html)
  assert.ok(out.includes("const $ = s => document.querySelector(s);"))
  assert.ok(out.includes("const $$ = s => [...document.querySelectorAll(s)];"))
  assert.ok(out.includes(`const token = "$& $' $1 $$";`))
  assert.ok(out.includes("document.fonts.ready"), "Bridge must re-measure after fonts load")
  assert.ok(out.includes("ev.target.tagName === 'IMG'"), "Bridge must re-measure after img load")
  assert.ok(out.includes("if (!el.id) el.id = id;"), "Bridge must auto-assign deterministic ids to headings without ids")
  assert.match(out, /font-src 'self' data: https:\/\/fonts\.gstatic\.com https:;/)
})


test("bridge eager-loads lazy images inside auto-height embeds", () => {
  const html = `<!doctype html><html><head></head><body><p>Map</p><img id="map" loading="lazy" src="data:image/png;base64,AAAA"></body></html>`
  const out = injectTutorialEmbedBridge(html)
  assert.ok(out.includes("function eagerLoadImages()"), "Bridge must define eager image loader")
  assert.ok(out.includes("img[loading=\"lazy\"]"), "Bridge must find lazy images")
  assert.ok(out.includes("img.setAttribute('loading', 'eager')"), "Bridge must switch lazy images to eager")
  assert.ok(out.includes("eagerLoadImages();"), "Bridge must invoke eager image loader")
  const match = out.match(/<script id="ab-bridge-script">([\s\S]*?)<\/script>/)
  assert.ok(match, "bridge script tag missing")
  assert.doesNotThrow(() => new Function(match[1]))
})
