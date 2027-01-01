import Link from "next/link"
import type {
  SingleLangContentBlock,
  SingleLangImage,
  SingleLangQuestion,
  SingleLangSolvedPaper,
  SingleLangTable,
} from "@/lib/pyqs/solved-paper-loader"
import {
  escapeHtml,
  sanitizeSolvedHtml,
  sanitizeSolvedSvg,
  sanitizeUrl,
} from "@/lib/pyqs/solved-sanitize"
import { formatSolvedMath } from "@/lib/pyqs/solved-math"
import { SolvedPaperDiagram } from "./SolvedPaperDiagram"
import type { DiagramType } from "@/data/pyq-solved/types"
import {
  SolvedPaperHeroActions,
  SolvedPaperProvider,
  SolvedProbableMcqInteractive,
  SolvedQuestionOptions,
} from "./SolvedPaperInteractive"

interface SolvedPaperCompactProps {
  paper: SingleLangSolvedPaper
  hindiAvailable: boolean
  pdfDownloadUrl?: string
  officialPaperUrl?: string
  officialPaperTitle?: string
}

const PROMOS = [
  { text: "Practice full-length mock tests with real exam timer & analytics.", label: "Explore Test Series", href: "/test-series" },
  { text: "Master Bihar Special, History & GS with structured AspirantBook books.", label: "Browse Books", href: "/books" },
  { text: "Sharpen elimination skills with AI-guided IET question drills.", label: "Try IET Drills", href: "/iet" },
  { text: "Revise concepts quickly with step-by-step free tutorials & Q&A.", label: "Open Tutorials", href: "/tutorials" },
]

function esc(input: string): string {
  return escapeHtml(formatSolvedMath(input))
}

function renderTableHtml(t: SingleLangTable): string {
  const cap = t.caption ? `<p class="sp-tc">${esc(t.caption)}</p>` : ""
  const th = t.headers.map((h) => `<th>${esc(h)}</th>`).join("")
  const tr = t.rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
    .join("")
  return `${cap}<div class="sp-tw"><table class="sp-t"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`
}

function renderImagesHtml(images?: SingleLangImage[]): string {
  if (!images?.length) return ""
  return images
    .map((im) => {
      const src = sanitizeUrl(im.url)
      if (!src) return ""
      const cap = im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ""
      return `<figure class="sp-img"><img src="${escapeHtml(src)}" alt="${esc(im.alt)}" loading="lazy" />${cap}</figure>`
    })
    .join("")
}

function renderBlockHtml(b: SingleLangContentBlock): string {
  const parts: string[] = []
  if (b.heading) parts.push(`<h4 class="sp-bh">${esc(b.heading)}</h4>`)
  if (b.paragraphs?.length) {
    for (const p of b.paragraphs) parts.push(`<p class="sp-p">${esc(p)}</p>`)
  }
  if (b.formula) parts.push(`<div class="sp-f">${esc(b.formula)}</div>`)
  if (b.flowSteps?.length) {
    const inner = b.flowSteps
      .map((s, i) => `<div>${esc(s)}</div>${i < b.flowSteps!.length - 1 ? `<div class="sp-ar">↓</div>` : ""}`)
      .join("")
    parts.push(`<div class="sp-flow">${inner}</div>`)
  }
  if (b.bullets?.length) {
    parts.push(`<ul class="sp-ul">${b.bullets.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`)
  }
  if (b.numbered?.length) {
    parts.push(`<ol class="sp-ol">${b.numbered.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`)
  }
  if (b.tables?.length) {
    for (const t of b.tables) parts.push(renderTableHtml(t))
  }
  if (b.images?.length) {
    parts.push(renderImagesHtml(b.images))
  }
  return parts.join("")
}

function calloutClass(type: string): string {
  const u = type.toUpperCase()
  if (u.includes("TRAP")) return "sp-co sp-co-trap"
  if (u.includes("REMEMBER")) return "sp-co sp-co-rem"
  if (u.includes("FACT-CHECK") || u.includes("QUALIFICATION")) return "sp-co sp-co-warn"
  if (u.includes("DELETED")) return "sp-co sp-co-del"
  if (u.includes("CURRENT")) return "sp-co sp-co-ca"
  return "sp-co"
}

export function buildStemHtml(q: SingleLangQuestion, passage?: SingleLangSolvedPaper["passages"][number]): string {
  const parts: string[] = []
  if (passage) {
    const pTitle = passage.title ? `<h3>${esc(passage.title)}</h3>` : ""
    const pTables = passage.tables?.map(renderTableHtml).join("") || ""
    parts.push(`<div class="sp-pas">${pTitle}<p class="sp-p">${esc(passage.text)}</p>${renderImagesHtml(passage.images)}${pTables}</div>`)
  }
  parts.push(`<p class="sp-q">${esc(q.question)}</p>`)
  if (q.statements?.length) {
    parts.push(`<ul class="sp-st">${q.statements.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`)
  }
  if (q.listMatch) {
    const lm = q.listMatch
    parts.push(
      `<div class="sp-lm"><div><h5>${esc(lm.list1Title)}</h5><ul>${lm.list1Items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div><div><h5>${esc(lm.list2Title)}</h5><ul>${lm.list2Items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div></div>`
    )
    if (lm.promptAfter) parts.push(`<p class="sp-p"><b>${esc(lm.promptAfter)}</b></p>`)
  }
  if (q.images?.length) parts.push(renderImagesHtml(q.images))
  if (q.tables?.length) parts.push(q.tables.map(renderTableHtml).join(""))
  return sanitizeSolvedHtml(parts.join(""))
}

export function buildSolutionHtml(q: SingleLangQuestion, isHi: boolean): string {
  const parts: string[] = []
  const answerText = q.correctAnswerDisplay || (q.isDeleted ? "DELETED" : q.correctAnswers.join(", "))
  const ansCls = q.isDeleted || q.hasCaution ? "sp-ans sp-ans-w" : "sp-ans"
  const ansLbl = isHi ? "सही उत्तर" : "Correct Answer"
  parts.push(`<div class="${ansCls}">${ansLbl}: ${esc(answerText)}</div>`)

  if (q.cautionNote) {
    parts.push(`<div class="sp-co sp-co-warn"><b>${isHi ? "नोट" : "KEY QUALIFICATION"}</b><div>${escapeHtml(q.cautionNote)}</div></div>`)
  }
  if (q.callouts?.length) {
    for (const c of q.callouts) {
      parts.push(`<div class="${calloutClass(c.type)}"><b>${escapeHtml(c.type)}</b><div>${escapeHtml(c.text)}</div></div>`)
    }
  }
  for (const b of q.explanation) parts.push(renderBlockHtml(b))

  if (q.diagram && (q.diagram.svg || q.diagram.markup || q.diagram.imageUrl || q.diagram.textSummary)) {
    const cap = q.diagram.caption ? `<p class="sp-tc">${escapeHtml(q.diagram.caption)}</p>` : ""
    if (q.diagram.svg) {
      parts.push(`<div class="sp-dig"><p class="sp-tc">${escapeHtml(q.diagram.title)}</p>${sanitizeSolvedSvg(q.diagram.svg)}${cap}</div>`)
    } else if (q.diagram.markup) {
      parts.push(`<div class="sp-dig">${sanitizeSolvedHtml(q.diagram.markup)}</div>`)
    } else if (q.diagram.imageUrl) {
      const src = sanitizeUrl(q.diagram.imageUrl)
      if (src) parts.push(`<figure class="sp-img"><img src="${escapeHtml(src)}" alt="${escapeHtml(q.diagram.title)}" loading="lazy" /><figcaption>${escapeHtml(q.diagram.caption || q.diagram.title)}</figcaption></figure>`)
    } else if (q.diagram.textSummary) {
      parts.push(`<div class="sp-co"><b>${escapeHtml(q.diagram.title)}</b><div>${escapeHtml(q.diagram.textSummary)}</div>${cap}</div>`)
    }
  }

  if (q.optionNotes.length > 0) {
    parts.push(`<h4 class="sp-bh">${escapeHtml(q.optionAnalysisHeading || (isHi ? "विकल्प विश्लेषण" : "Option-wise Analysis"))}</h4>`)
    const items = q.optionNotes
      .map((n) => {
        const cls = n.verdict === "correct" ? "sp-ok" : n.verdict === "caution" || n.verdict === "deleted" ? "sp-warn" : "sp-bad"
        const lbl = n.label ? ` ${escapeHtml(n.label)}:` : ""
        return `<li class="${cls}"><b>(${escapeHtml(n.letter)})${lbl}</b> ${escapeHtml(n.text)}</li>`
      })
      .join("")
    parts.push(`<ul class="sp-oa">${items}</ul>`)
  }

  if (q.relatedFactsSections?.length) {
    for (const s of q.relatedFactsSections) parts.push(renderBlockHtml(s))
  }
  return sanitizeSolvedHtml(parts.join(""))
}

export function SolvedPaperCompact({
  paper,
  hindiAvailable,
  pdfDownloadUrl,
  officialPaperUrl,
  officialPaperTitle,
}: SolvedPaperCompactProps) {
  const isHi = paper.lang === "hi"
  const { meta, questions } = paper
  const passageById = new Map(paper.passages.map((p) => [p.id, p]))
  const pdfUrl = pdfDownloadUrl || `/api/pyqs/solved/${meta.slug}/pdf`
  const correctByNumber: Record<number, "A" | "B" | "C" | "D" | "E" | "DELETED"> = {}
  let deletedCount = 0
  for (const q of questions) {
    if (q.isDeleted) {
      correctByNumber[q.number] = "DELETED"
      deletedCount += 1
    } else if (q.correctAnswers[0]) {
      correctByNumber[q.number] = q.correctAnswers[0]
    }
  }

  const quickRowsHtml = sanitizeSolvedHtml(
    questions
      .map((q) => {
        const ans = q.isDeleted ? "DELETED" : q.correctAnswers.join(", ")
        const note = q.quickRevNote ? ` (${escapeHtml(q.quickRevNote)})` : q.hasCaution ? " *" : ""
        return `<tr><td>Q${q.number}</td><td><b>${escapeHtml(ans)}${note}</b></td><td>${escapeHtml(q.quickRevTopic || q.title)}</td></tr>`
      })
      .join("")
  )

  const paperKey = meta.slug.includes("67th")
    ? "67th"
    : meta.slug.includes("68th")
      ? "68th"
      : meta.slug.includes("69th")
        ? "69th"
        : meta.slug.includes("70th")
          ? "70th"
          : meta.slug.includes("71st")
            ? "71st"
            : meta.slug
  const setParam = pdfUrl.includes("?") ? pdfUrl.slice(pdfUrl.indexOf("?")) : ""

  return (
    <SolvedPaperProvider
      slug={meta.slug}
      paperKey={paperKey}
      totalQuestions={questions.length}
      deletedCount={deletedCount}
      correctByNumber={correctByNumber}
    >
      <div className="sp-wrap">
        <header className="sp-hero">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link href={`/pyqs/${meta.exam.toLowerCase()}`} className="sp-back">
              ← {isHi ? `${meta.exam.toUpperCase()} प्रश्नपत्र` : `Back to ${meta.exam.toUpperCase()} PYQs`}
            </Link>
            {hindiAvailable && !isHi && (
              <Link href={`/pyqs/${meta.slug}/hi`} className="sp-lang" hrefLang="hi">
                हिन्दी में पढ़ें
              </Link>
            )}
            {isHi && (
              <Link href={`/pyqs/${meta.slug}`} className="sp-lang" hrefLang="en">
                Read in English
              </Link>
            )}
            {officialPaperUrl && (
              <Link href={officialPaperUrl} className="sp-lang">
                {isHi
                  ? "आधिकारिक प्रश्नपत्र PDF →"
                  : officialPaperTitle
                    ? `${officialPaperTitle} — Question Paper PDF →`
                    : "Official Question Paper PDF →"}
              </Link>
            )}
          </div>
          <h1>{meta.title}</h1>
          {meta.subtitle && <p className="sp-sub">{meta.subtitle}</p>}
          <div className="sp-tags">
            <span className="sp-tag">{questions.length} {isHi ? "प्रश्न" : "Questions"}</span>
            {meta.setCode && <span className="sp-tag">{meta.setCode}</span>}
            {meta.examDate && <span className="sp-tag">{meta.examDate}</span>}
            {meta.shift && <span className="sp-tag">{meta.shift}</span>}
            {meta.totalMarks !== undefined && <span className="sp-tag">{meta.totalMarks} {isHi ? "अंक" : "Marks"}</span>}
            {meta.negativeMarks !== undefined && <span className="sp-tag">-{meta.negativeMarks} {isHi ? "नेगेटिव" : "Negative"}</span>}
            {meta.durationMinutes !== undefined && <span className="sp-tag">{meta.durationMinutes} min</span>}
            <span className="sp-tag">{meta.sourceType}</span>
            <span className="sp-tag">{meta.answerKeyStatus} KEY</span>
            {deletedCount > 0 && <span className="sp-tag">{deletedCount} Deleted</span>}
          </div>
          <div className="mt-3">
            <SolvedPaperHeroActions
              slug={meta.slug}
              setParam={setParam}
            />
          </div>
        </header>

        <main>
          {questions.map((q, idx) => {
            const passage = q.passageId ? passageById.get(q.passageId) : undefined
            const stemHtml = buildStemHtml(q, passage)
            const solHtml = buildSolutionHtml(q, isHi)
            const hasLegacyOnlyDiagram =
              q.diagram?.type && !q.diagram.svg && !q.diagram.markup && !q.diagram.imageUrl && !q.diagram.textSummary
            const promo = idx > 0 && idx % 10 === 0 ? PROMOS[Math.floor((idx / 10) - 1) % PROMOS.length] : null

            return (
              <div key={q.number}>
                {promo && (
                  <aside className="sp-promo print:hidden">
                    <span>{promo.text}</span>
                    <Link href={promo.href}>{promo.label} →</Link>
                  </aside>
                )}
                <article id={`q-${q.number}`} className="sp-card">
                  <div className="sp-ch">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="sp-qnum">Q{q.number}</span>
                      <span>{q.title}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="sp-sec">{q.section || q.sectionCode}</span>
                      {q.marks !== undefined && <span className="sp-sec">+{q.marks}</span>}
                      {q.negativeMarks !== undefined && <span className="sp-sec">-{q.negativeMarks}</span>}
                      {q.isDeleted && <span className="sp-badge-del">DELETED</span>}
                      {q.isMultipleCorrect && <span className="sp-badge-multi">MULTIPLE CORRECT</span>}
                      {!q.isDeleted && q.hasCaution && <span className="sp-badge-warn">VERIFY</span>}
                    </div>
                  </div>
                  <div className="sp-cb">
                    <div dangerouslySetInnerHTML={{ __html: stemHtml }} />
                    {q.options.length > 0 && (
                      <SolvedQuestionOptions
                        questionNumber={q.number}
                        options={q.options}
                        correctAnswer={q.isDeleted ? "DELETED" : (q.correctAnswers[0] || "DELETED")}
                        isDeleted={q.isDeleted}
                      />
                    )}
                    <div className="sp-sol" dangerouslySetInnerHTML={{ __html: solHtml }} />
                    {hasLegacyOnlyDiagram && q.diagram?.type && (
                      <SolvedPaperDiagram
                        type={q.diagram.type as DiagramType}
                        title={q.diagram.title}
                        caption={q.diagram.caption}
                      />
                    )}
                    {q.probableMcq && (
                      <SolvedProbableMcqInteractive
                        question={q.probableMcq.question}
                        options={q.probableMcq.options}
                        correctLetter={q.probableMcq.correctLetter}
                        explanation={q.probableMcq.explanation}
                      />
                    )}
                  </div>
                </article>
              </div>
            )
          })}
        </main>

        <section id="quick-revision-key" className="sp-rev">
          <h2>{isHi ? "त्वरित रिवीज़न उत्तर कुंजी" : "Quick Revision Answer Key"}</h2>
          <div className="sp-tw" style={{ margin: 0, border: "none", borderRadius: 0 }}>
            <table className="sp-t">
              <thead>
                <tr>
                  <th>Q</th>
                  <th>{isHi ? "उत्तर" : "Answer"}</th>
                  <th>{isHi ? "मुख्य विषय" : "Topic"}</th>
                </tr>
              </thead>
              <tbody dangerouslySetInnerHTML={{ __html: quickRowsHtml }} />
            </table>
          </div>
          {meta.footnotes?.map((f, i) => (
            <p key={i} className="sp-fn">{f}</p>
          ))}
        </section>

        {paper.highPriorityRevision && paper.highPriorityRevision.length > 0 && (
          <section className="sp-rev">
            <h2>{isHi ? "उच्च प्राथमिकता रिवीज़न" : "High-Priority Revision"}</h2>
            {paper.highPriorityRevision.map((grp, i) => (
              <div key={i}>
                <h3 className="sp-bh" style={{ margin: ".7rem .95rem .35rem" }}>{grp.group}</h3>
                <div className="sp-tw" style={{ margin: "0 .95rem .7rem" }}>
                  <table className="sp-t">
                    <tbody>
                      {grp.items.map((it, j) => (
                        <tr key={j}>
                          <td><b>{it.q}</b></td>
                          <td>{it.a}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </SolvedPaperProvider>
  )
}
