/**
 * Lightweight, zero-dependency LaTeX-to-Unicode math formatter for solved PYQ papers.
 * Keeps pages fast on free tier (zero client JS / KaTeX CSS bloat) while turning
 * common LaTeX expressions into crisp, readable Unicode text.
 */

const SUP_MAP: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "+": "⁺",
  "-": "⁻",
  "−": "⁻",
  "=": "⁼",
  "(": "⁽",
  ")": "⁾",
  "n": "ⁿ",
  "t": "ᵗ",
  "i": "ⁱ",
}

const SUB_MAP: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
  "+": "₊",
  "-": "₋",
  "=": "₌",
  "(": "₍",
  ")": "₎",
  "n": "ₙ",
  "r": "ᵣ",
  "a": "ₐ",
  "x": "ₓ",
}

function toSup(s: string): string {
  return [...s].map((ch) => SUP_MAP[ch] ?? ch).join("")
}

function toSub(s: string): string {
  return [...s].map((ch) => SUB_MAP[ch] ?? ch).join("")
}

function convertExpr(raw: string): string {
  let s = raw.trim()

  // Unwrap \boxed{...}, \text{...}, \mathrm{...}, \mathbf{...}
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\boxed\{([^{}]+)\}/g, "$1")
    s = s.replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, "$1")
    s = s.replace(/\\left\s*([()[\]{}|])/g, "$1")
    s = s.replace(/\\right\s*([()[\]{}|])/g, "$1")
  }

  // Convert \sqrt{x} -> √(x) or √x
  s = s.replace(/\\sqrt\{([^{}]+)\}/g, (_, inner: string) =>
    inner.length === 1 ? `√${inner}` : `√(${inner})`
  )

  // Convert \frac{a}{b} (iteratively handles simple nesting)
  for (let i = 0; i < 4; i++) {
    const next = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, (_, a: string, b: string) => {
      const num = a.trim()
      const den = b.trim()
      const wrapNum = /[+\-−\s]/.test(num) ? `(${num})` : num
      const wrapDen = /[+\-−×\s]/.test(den) ? `(${den})` : den
      return `${wrapNum}/${wrapDen}`
    })
    if (next === s) break
    s = next
  }
  // Shorthand \frac1{25}
  s = s.replace(/\\frac(\d)\{([^{}]+)\}/g, "$1/$2")

  // Common LaTeX symbols
  s = s
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\pm/g, "±")
    .replace(/\\neq|\\ne\b/g, "≠")
    .replace(/\\leq|\\le\b/g, "≤")
    .replace(/\\geq|\\ge\b/g, "≥")
    .replace(/\\approx/g, "≈")
    .replace(/\\Rightarrow/g, "⇒")
    .replace(/\\rightarrow|\\to\b/g, "→")
    .replace(/\\leftarrow/g, "←")
    .replace(/\\cap/g, "∩")
    .replace(/\\cup/g, "∪")
    .replace(/\\in\b/g, "∈")
    .replace(/\\infty/g, "∞")
    .replace(/\\propto/g, "∝")
    .replace(/\\pi\b/g, "π")
    .replace(/\\theta\b/g, "θ")
    .replace(/\\Delta\b/g, "Δ")
    .replace(/\\alpha\b/g, "α")
    .replace(/\\beta\b/g, "β")
    .replace(/\\omega\b/g, "ω")
    .replace(/\^\\circ|\\circ/g, "°")
    .replace(/\\quad|\\qquad/g, " ")
    .replace(/\\,|\\;|\\:|\\ /g, " ")
    .replace(/\\[%]/g, "%")

  // Superscripts & subscripts
  s = s.replace(/\^\{([^{}]+)\}/g, (_, g: string) => toSup(g))
  s = s.replace(/\^([0-9nt+\-])/g, (_, g: string) => toSup(g))
  s = s.replace(/_\{([^{}]+)\}/g, (_, g: string) => toSub(g))
  s = s.replace(/_([0-9nrax])/g, (_, g: string) => toSub(g))

  // Remove empty group prefixes like {}^nC_r
  s = s.replace(/\{\}/g, "")
  // Normalize binary minus spacing lightly (avoid breaking negative literals)
  s = s.replace(/\s+/g, " ").trim()
  return s
}

const HAS_LATEX_RE = /\\\[|\\\(|\\frac|\\boxed|\\text\{|\\times|\\sqrt|\\Rightarrow|\\cap|\\cup|\\circ|\^\s*\{|\^\\circ/

/**
 * Convert inline `\(...\)` and display `\[...\]` LaTeX expressions in a string
 * into readable Unicode plain text. Strings without LaTeX pass through untouched.
 */
export function formatSolvedMath(input: string): string {
  if (!input || !HAS_LATEX_RE.test(input)) return input

  let out = input.replace(/\\\[([\s\S]*?)\\\]/g, (_, inner: string) => convertExpr(inner))
  out = out.replace(/\\\(([\s\S]*?)\\\)/g, (_, inner: string) => convertExpr(inner))
  return out
}

/**
 * Count LaTeX expressions present in a string (for admin preview reporting).
 */
export function countLatexExpressions(input: string): number {
  if (!input) return 0
  const display = input.match(/\\\[[\s\S]*?\\\]/g) || []
  const inline = input.match(/\\\([\s\S]*?\\\)/g) || []
  return display.length + inline.length
}
