"use client"

import type { DiagramType } from "@/data/pyq-solved/types"
import { ArrowRight, Shield, Landmark, BookOpen, HeartPulse, Coins } from "lucide-react"

interface SolvedPaperDiagramProps {
  type: DiagramType
  title: string
  caption?: string
}

/**
 * Clean editorial SVG / schematic diagrams for the 71st BPSC Prelims Solved Handbook.
 * Palette: Deep Navy (#0F2942), Muted Teal (#0F766E), Restrained Gold (#B45309).
 * Dark-mode safe & crisp in A4 print PDF output.
 */
export function SolvedPaperDiagram({ type, title, caption }: SolvedPaperDiagramProps) {
  return (
    <figure className="my-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/50 p-3.5 sm:p-4 break-inside-avoid print:bg-slate-50 print:border-slate-300">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <figcaption className="text-xs sm:text-sm font-bold text-[#0F2942] dark:text-sky-200 print:text-[#0F2942]">
          {title}
        </figcaption>
        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 print:bg-slate-200 print:text-slate-700">
          Schematic · Not to scale
        </span>
      </div>

      <div className="overflow-x-auto">
        {type === "hdi" && (
          <div className="min-w-[280px] space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-lg border-t-4 border-[#0F766E] bg-white dark:bg-slate-800 p-3 shadow-xs">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E] dark:text-teal-300 mb-1">
                  <HeartPulse className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>1. Health</span>
                </div>
                <p className="text-[11px] text-slate-700 dark:text-slate-200 font-medium">Life expectancy at birth</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">India: 58.6 yrs (1990) → ~72 yrs (2023)</p>
              </div>
              <div className="rounded-lg border-t-4 border-[#0F2942] bg-white dark:bg-slate-800 p-3 shadow-xs">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2942] dark:text-sky-300 mb-1">
                  <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>2. Education</span>
                </div>
                <p className="text-[11px] text-slate-700 dark:text-slate-200 font-medium">Mean &amp; expected years of schooling</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Measures attainment &amp; access</p>
              </div>
              <div className="rounded-lg border-t-4 border-[#B45309] bg-white dark:bg-slate-800 p-3 shadow-xs">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-amber-300 mb-1">
                  <Coins className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>3. Standard of Living</span>
                </div>
                <p className="text-[11px] text-slate-700 dark:text-slate-200 font-medium">GNI per capita (PPP)</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Purchasing-power adjusted income</p>
              </div>
            </div>
            <div className="text-center text-[11px] font-semibold bg-[#0F2942] text-white rounded-lg py-1.5 px-3">
              HDI = Geometric Mean of (Health Index × Education Index × Income Index) — since 2010
            </div>
          </div>
        )}

        {type === "ai-governance" && (
          <FlowDiagram
            steps={[
              { label: "Development", sub: "Data, training & models" },
              { label: "Deployment", sub: "Healthcare, education, gov" },
              { label: "Governance", sub: "Standards, safety & rules" },
              { label: "Accountability", sub: "Fairness, audits & trust" },
            ]}
          />
        )}

        {type === "akashteer" && (
          <FlowDiagram
            steps={[
              { label: "Radars & Sensors", sub: "Aerial object detected" },
              { label: "Air Picture", sub: "Integrated tracking network" },
              { label: "Command & Control", sub: "C4ISR assessment" },
              { label: "Defence Response", sub: "Coordinated authorised units" },
            ]}
            accent="teal"
          />
        )}

        {type === "indus" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-[280px]">
            <div className="rounded-lg border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0F2942] dark:text-sky-200">
                  Western Rivers (IJC)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-200/80 dark:bg-sky-900 text-sky-900 dark:text-sky-200">
                  Principally Pakistan*
                </span>
              </div>
              <div className="space-y-1.5">
                {["Indus", "Jhelum", "Chenab"].map((r) => (
                  <div key={r} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-600 shrink-0" aria-hidden="true" />
                    <div className="h-1 flex-1 rounded bg-sky-300 dark:bg-sky-700" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 w-16">{r}</span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-600 dark:text-slate-300">
                *India permitted specified domestic, non-consumptive, agricultural &amp; hydro uses.
              </p>
            </div>
            <div className="rounded-lg border border-teal-300 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0F766E] dark:text-teal-200">
                  Eastern Rivers (RBS)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-200/80 dark:bg-teal-900 text-teal-900 dark:text-teal-200">
                  Unrestricted India
                </span>
              </div>
              <div className="space-y-1.5">
                {["Ravi", "Beas", "Sutlej"].map((r) => (
                  <div key={r} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E] shrink-0" aria-hidden="true" />
                    <div className="h-1 flex-1 rounded bg-teal-400 dark:bg-teal-700" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 w-16">{r}</span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-600 dark:text-slate-300">
                Signed 19 September 1960 · Facilitated by the World Bank.
              </p>
            </div>
          </div>
        )}

        {type === "cpm" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-[280px]">
            {[
              { title: "Health Deprivation", detail: "Child malnutrition (underweight children)" },
              { title: "Education Deprivation", detail: "Female illiteracy (not male illiteracy)" },
              { title: "Healthcare Access", detail: "Births unattended by trained personnel" },
            ].map((item, idx) => (
              <div
                key={item.title}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 flex flex-col gap-1"
              >
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-[#0F2942] text-white text-[11px] font-bold">
                  {idx + 1}
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</span>
                <span className="text-[11px] text-slate-600 dark:text-slate-300">{item.detail}</span>
              </div>
            ))}
          </div>
        )}

        {type === "plfs" && (
          <div className="space-y-3 min-w-[280px]">
            {[
              { label: "Rural Female LFPR", y17: 24.6, y23: 47.6 },
              { label: "Urban Female LFPR", y17: 20.4, y23: 28.0 },
              { label: "All-India Female LFPR", y17: 23.3, y23: 41.7 },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  <span>{row.label}</span>
                  <span>
                    {row.y17}% → <strong className="text-[#0F766E] dark:text-teal-300">{row.y23}%</strong>
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-2.5 w-full rounded bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-[#0F2942]/70 rounded"
                      style={{ width: `${(row.y17 / 60) * 100}%` }}
                      aria-label={`${row.label} 2017-18: ${row.y17}%`}
                    />
                  </div>
                  <div className="h-2.5 w-full rounded bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-[#0F766E] rounded"
                      style={{ width: `${(row.y23 / 60) * 100}%` }}
                      aria-label={`${row.label} 2023-24: ${row.y23}%`}
                    />
                  </div>
                </div>
              </div>
            ))}
            <div className="flex items-center gap-4 text-[10px] text-slate-600 dark:text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#0F2942]/70" /> 2017–18
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E]" /> 2023–24
              </span>
            </div>
          </div>
        )}

        {type === "bihar-economy" && (
          <div className="space-y-3 min-w-[280px]">
            <div className="flex h-7 w-full rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600">
              <div
                className="bg-[#0F766E] text-white text-[11px] font-bold flex items-center justify-center"
                style={{ width: "58.6%" }}
              >
                Tertiary: 58.6%
              </div>
              <div
                className="bg-[#0F2942] text-white text-[10px] font-semibold flex items-center justify-center"
                style={{ width: "41.4%" }}
              >
                Primary + Secondary: 41.4%
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5">
                <strong className="text-[#0F2942] dark:text-sky-300 block">Primary Sector</strong>
                <span className="text-slate-600 dark:text-slate-300">Agriculture, livestock, forestry, fishing</span>
              </div>
              <div className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5">
                <strong className="text-[#B45309] dark:text-amber-300 block">Secondary Sector</strong>
                <span className="text-slate-600 dark:text-slate-300">Manufacturing, construction, utilities</span>
              </div>
              <div className="rounded-lg bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-2.5">
                <strong className="text-[#0F766E] dark:text-teal-300 block">Tertiary Sector (58.6%)</strong>
                <span className="text-slate-600 dark:text-slate-300">Trade, transport, banking, education, health</span>
              </div>
            </div>
          </div>
        )}

        {type === "panchayati-raj" && (
          <FlowDiagram
            steps={[
              { label: "Gram Panchayat", sub: "Village level" },
              { label: "Panchayat Samiti", sub: "Intermediate / Block" },
              { label: "Zila Parishad", sub: "District level" },
            ]}
            accent="teal"
          />
        )}

        {type === "seventh-schedule" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-[280px]">
            <div className="rounded-lg border-l-4 border-[#0F2942] bg-white dark:bg-slate-800 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2942] dark:text-sky-300 mb-1">
                <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Union List</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">Law-making by Parliament only.</p>
            </div>
            <div className="rounded-lg border-l-4 border-[#0F766E] bg-white dark:bg-slate-800 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E] dark:text-teal-300 mb-1">
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>State List</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                State Legislatures (e.g., agricultural income tax, electricity tax).
              </p>
            </div>
            <div className="rounded-lg border-l-4 border-[#B45309] bg-white dark:bg-slate-800 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-amber-300 mb-1">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Concurrent List</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Both Parliament &amp; States (e.g., wildlife protection, price control).
              </p>
            </div>
          </div>
        )}

        {type === "parliament-procedure" && (
          <FlowDiagram
            steps={[
              { label: "Summoning", sub: "Calling House to meet" },
              { label: "Session", sub: "Legislative business" },
              { label: "Prorogation", sub: "President ends session" },
              { label: "Dissolution", sub: "Terminates Lok Sabha only" },
            ]}
          />
        )}

        {type === "hormuz-flow" && (
          <FlowDiagram
            steps={[
              { label: "Persian Gulf", sub: "Major oil exporters" },
              { label: "Strait of Hormuz", sub: "Strategic chokepoint" },
              { label: "Gulf of Oman", sub: "Iran · Oman · UAE" },
              { label: "Arabian Sea", sub: "→ Indian Ocean" },
            ]}
            accent="teal"
          />
        )}

        {type === "strait-vs-isthmus" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-[280px]">
            <div className="rounded-lg border-2 border-[#0F766E] bg-white dark:bg-slate-800 p-3 space-y-1.5">
              <p className="text-xs font-extrabold text-[#0F766E] dark:text-teal-300">
                Strait (जलडमरूमध्य)
              </p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200 leading-snug">
                Narrow <strong>water channel</strong> connecting two large water bodies and separating two landmasses.
              </p>
              <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                Examples: Hormuz, Malacca, Bab-el-Mandeb, Palk
              </p>
            </div>
            <div className="rounded-lg border-2 border-[#B45309] bg-white dark:bg-slate-800 p-3 space-y-1.5">
              <p className="text-xs font-extrabold text-[#B45309] dark:text-amber-300">
                Isthmus (स्थलडमरूमध्य)
              </p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200 leading-snug">
                Narrow <strong>strip of land</strong> connecting two large landmasses with water on both sides.
              </p>
              <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                Examples: Kra (Devil&apos;s Neck), Panama, Suez, Corinth
              </p>
            </div>
          </div>
        )}

        {type === "panch-prayag" && (
          <FlowDiagram
            steps={[
              { label: "Vishnuprayag", sub: "+ Dhauliganga" },
              { label: "Nandprayag", sub: "+ Nandakini" },
              { label: "Karnaprayag", sub: "+ Pindar" },
              { label: "Rudraprayag", sub: "+ Mandakini" },
              { label: "Devprayag", sub: "+ Bhagirathi → Ganga" },
            ]}
            accent="teal"
          />
        )}

        {type === "energy-conservation" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-[280px]">
            <div className="rounded-lg border-t-4 border-[#0F2942] bg-white dark:bg-slate-800 p-3 text-center">
              <p className="text-xs font-extrabold text-[#0F2942] dark:text-sky-200">Top (h = max)</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200 mt-1">PE = mgh (Max)</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">KE = 0</p>
            </div>
            <div className="rounded-lg border-t-4 border-[#0F766E] bg-white dark:bg-slate-800 p-3 text-center">
              <p className="text-xs font-extrabold text-[#0F766E] dark:text-teal-300">Mid-fall</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200 mt-1">PE decreases ↓</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200">KE increases ↑</p>
            </div>
            <div className="rounded-lg border-t-4 border-[#B45309] bg-white dark:bg-slate-800 p-3 text-center">
              <p className="text-xs font-extrabold text-[#B45309] dark:text-amber-300">Bottom (h → 0)</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">PE = 0</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200">KE = ½mv² (Max)</p>
            </div>
          </div>
        )}

        {type === "cell-membrane" && (
          <div className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-3 space-y-2 min-w-[280px]">
            <p className="text-[11px] font-bold text-[#0F2942] dark:text-sky-200 text-center">
              Fluid Mosaic Model — Singer &amp; Nicolson (1972)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-center">
              <div className="rounded-md bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 p-2">
                <strong className="text-[#0F2942] dark:text-sky-200 block">Phospholipid Bilayer</strong>
                <span className="text-slate-600 dark:text-slate-300">Fluid structural base</span>
              </div>
              <div className="rounded-md bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 p-2">
                <strong className="text-[#0F766E] dark:text-teal-300 block">Embedded Proteins</strong>
                <span className="text-slate-600 dark:text-slate-300">Integral &amp; peripheral</span>
              </div>
              <div className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-2">
                <strong className="text-[#B45309] dark:text-amber-300 block">Cholesterol &amp; Carbs</strong>
                <span className="text-slate-600 dark:text-slate-300">Stability &amp; recognition</span>
              </div>
            </div>
          </div>
        )}

        {type === "xylem-phloem" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-[280px]">
            <div className="rounded-lg border-l-4 border-[#0F2942] bg-white dark:bg-slate-800 p-3 space-y-1">
              <p className="text-xs font-extrabold text-[#0F2942] dark:text-sky-200">Xylem (जाइलम)</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200">
                Water + dissolved minerals · Generally upward ↑
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Tracheids &amp; vessels (mostly dead conducting cells)
              </p>
            </div>
            <div className="rounded-lg border-l-4 border-[#0F766E] bg-white dark:bg-slate-800 p-3 space-y-1">
              <p className="text-xs font-extrabold text-[#0F766E] dark:text-teal-300">Phloem (फ्लोएम)</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200">
                Food (translocation) · Bidirectional ↑↓
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Sieve tubes &amp; companion cells (mostly living)
              </p>
            </div>
          </div>
        )}

        {type === "fruit-structure" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-[280px]">
            <div className="rounded-lg border-2 border-[#B45309] bg-amber-50/70 dark:bg-amber-950/30 p-3 text-center">
              <p className="text-xs font-extrabold text-[#B45309] dark:text-amber-300">1. Epicarp</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200 mt-1">Outer thin skin / peel</p>
            </div>
            <div className="rounded-lg border-2 border-emerald-600 bg-emerald-50/80 dark:bg-emerald-950/30 p-3 text-center">
              <p className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">2. Mesocarp (Edible)</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200 mt-1">Middle fleshy &amp; juicy part</p>
            </div>
            <div className="rounded-lg border-2 border-[#0F2942] bg-slate-100 dark:bg-slate-800 p-3 text-center">
              <p className="text-xs font-extrabold text-[#0F2942] dark:text-sky-200">3. Endocarp</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-200 mt-1">Hard layer around the seed</p>
            </div>
          </div>
        )}
      </div>

      {caption && (
        <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 italic">{caption}</p>
      )}
    </figure>
  )
}

function FlowDiagram({
  steps,
  accent = "navy",
}: {
  steps: { label: string; sub: string }[]
  accent?: "navy" | "teal"
}) {
  const borderClass = accent === "teal" ? "border-[#0F766E]" : "border-[#0F2942]"
  const textClass =
    accent === "teal" ? "text-[#0F766E] dark:text-teal-300" : "text-[#0F2942] dark:text-sky-200"

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 min-w-[260px]">
      {steps.map((step, i) => (
        <div key={step.label} className="flex flex-col sm:flex-row items-center gap-2 flex-1 min-w-0">
          <div
            className={`w-full rounded-lg border-2 ${borderClass} bg-white dark:bg-slate-800 px-3 py-2 text-center shadow-xs`}
          >
            <p className={`text-xs font-bold leading-snug ${textClass}`}>{step.label}</p>
            <p className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
              {step.sub}
            </p>
          </div>
          {i < steps.length - 1 && (
            <ArrowRight
              className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 rotate-90 sm:rotate-0"
              aria-hidden="true"
            />
          )}
        </div>
      ))}
    </div>
  )
}
