import assert from "node:assert/strict"
import test from "node:test"
import {
  escapeHtml,
  sanitizeSolvedHtml,
  sanitizeSolvedSvg,
  sanitizeUrl,
} from "../../lib/pyqs/solved-sanitize"
import { isPaperHindiEnabled } from "../../lib/pyqs/solved-metadata"

test("escapeHtml escapes special HTML characters", () => {
  assert.equal(escapeHtml(`<script>alert("x") & 'y'</script>`), "&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;")
})

test("sanitizeUrl allows safe protocols and blocks javascript/vbscript/html data URIs", () => {
  assert.equal(sanitizeUrl("https://aspirantbook.com/img.png"), "https://aspirantbook.com/img.png")
  assert.equal(sanitizeUrl("/images/diagram.png"), "/images/diagram.png")
  assert.equal(sanitizeUrl("#q-1"), "#q-1")
  assert.equal(sanitizeUrl("javascript:alert(1)"), "")
  assert.equal(sanitizeUrl("data:text/html,<script>alert(1)</script>"), "")
  assert.ok(sanitizeUrl("data:image/png;base64,iVBORw0KGgo=").startsWith("data:image/png;base64,"))
})

test("sanitizeSolvedHtml strips script, iframe, foreignObject, on* handlers, and javascript URLs", () => {
  const dirty = `<div onclick="alert(1)"><script>evil()</script><iframe src="x"></iframe><a href="javascript:alert(2)">ok</a><p>Safe</p></div>`
  const clean = sanitizeSolvedHtml(dirty)
  assert.ok(!/script/i.test(clean))
  assert.ok(!/iframe/i.test(clean))
  assert.ok(!/onclick/i.test(clean))
  assert.ok(!/javascript:/i.test(clean))
  assert.ok(clean.includes("<p>Safe</p>"))
})

test("sanitizeSolvedSvg strips foreignObject/script and requires svg root", () => {
  assert.equal(sanitizeSolvedSvg("<div>not svg</div>"), "")
  const clean = sanitizeSolvedSvg(`<svg viewBox="0 0 10 10" onload="x()"><script>bad()</script><foreignObject><b>hi</b></foreignObject><circle cx="5" cy="5" r="4"/></svg>`)
  assert.ok(clean.startsWith("<svg"))
  assert.ok(!/script|foreignObject|onload/i.test(clean))
  assert.ok(clean.includes("<circle"))
})

test("isPaperHindiEnabled requires both 'hi' in languages and non-null r2KeyHi", () => {
  assert.equal(isPaperHindiEnabled({ languages: ["en"], r2KeyHi: null }), false)
  assert.equal(isPaperHindiEnabled({ languages: ["en", "hi"], r2KeyHi: null }), false)
  assert.equal(isPaperHindiEnabled({ languages: ["en"], r2KeyHi: "pyq-solved/x/v1/hi.json.gz" }), false)
  assert.equal(isPaperHindiEnabled({ languages: ["en", "hi"], r2KeyHi: "pyq-solved/x/v1/hi.json.gz" }), true)
})
