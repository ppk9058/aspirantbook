"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import type { IetEliminationResult } from "@/lib/iet/format";
import {
  computeOptionEvidenceScores,
  POLITY_ECONOMY_SHRINKAGE_ALPHA,
} from "@/lib/iet/redaction";

interface IetEvidenceModelProps {
  result: IetEliminationResult;
}

function formatSigned(val: number): string {
  const fixed = val.toFixed(2);
  return val > 0 ? `+${fixed}` : fixed;
}

export function IetEvidenceModel({ result }: IetEvidenceModelProps) {
  const computedScores = computeOptionEvidenceScores(
    result.options,
    result.polity_economy_warning
  );
  const scoreMap = new Map(computedScores.map((s) => [s.option, s]));

  const rows = result.options.map((opt) => {
    const fallback = scoreMap.get(opt.option) ?? { s: 0, sPrime: 0 };
    const s = typeof opt.evidence_s === "number" ? opt.evidence_s : fallback.s;
    const sPrime =
      typeof opt.evidence_s_prime === "number" ? opt.evidence_s_prime : fallback.sPrime;
    return {
      option: opt.option,
      label: `(${opt.option.toUpperCase()})`,
      s,
      sPrime,
      pct: opt.pct,
      p: opt.p,
      isRecommended: opt.is_recommended,
      isLowProb: opt.is_low_prob,
    };
  });

  const maxAbsS = Math.max(
    1,
    ...rows.map((r) => Math.max(Math.abs(r.s), Math.abs(r.sPrime)))
  );

  // Logistic curve points for SVG (c): S in [-3, +3] -> p = 1 / (1 + e^-S)
  const curvePoints: string[] = [];
  for (let i = 0; i <= 30; i += 1) {
    const sVal = -3 + (i / 30) * 6;
    const pVal = 1 / (1 + Math.exp(-sVal));
    const x = 30 + ((sVal + 3) / 6) * 230;
    const y = 98 - pVal * 80;
    curvePoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <details
      className="rounded-xl border border-border bg-muted/20 px-3 py-2"
      data-testid="iet-calc-details"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground">
        <span>How were these % calculated? · Evidence Aggregation Model</span>
        <ChevronDown className="h-4 w-4 shrink-0" />
      </summary>

      <div className="mt-2 space-y-4 border-t border-border/60 pt-3 pb-2 text-xs text-foreground">
        {/* Pipeline diagram */}
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 540 52"
            className="h-12 min-w-[460px] w-full text-foreground"
            role="img"
            aria-label="Evidence pipeline: Parser, Signal screening, Evidence aggregation, Normalization, Recommendation"
          >
            {[
              { x: 4, w: 76, label: "Parser" },
              { x: 96, w: 106, label: "Signal screening" },
              { x: 218, w: 118, label: "Evidence aggregation" },
              { x: 352, w: 90, label: "Normalization" },
              { x: 458, w: 78, label: "Pick" },
            ].map((box, idx, arr) => (
              <g key={box.label}>
                <rect
                  x={box.x}
                  y={10}
                  width={box.w}
                  height={30}
                  rx={6}
                  className="fill-background stroke-border"
                  strokeWidth={1.2}
                />
                <text
                  x={box.x + box.w / 2}
                  y={29}
                  textAnchor="middle"
                  className="fill-foreground text-[10px] font-medium"
                >
                  {box.label}
                </text>
                {idx < arr.length - 1 && (
                  <path
                    d={`M ${box.x + box.w + 2} 25 L ${arr[idx + 1].x - 2} 25`}
                    className="stroke-muted-foreground"
                    strokeWidth={1.3}
                    markerEnd="url(#iet-arrow)"
                  />
                )}
              </g>
            ))}
            <defs>
              <marker
                id="iet-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className="fill-muted-foreground" />
              </marker>
            </defs>
          </svg>
        </div>

        {/* Model statement */}
        <div className="rounded-lg border border-border/70 bg-background/80 p-3 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Evidence Aggregation Model
          </p>
          <p className="font-mono text-[11px] leading-relaxed text-foreground">
            S<sub>o</sub> = λ<sub>0</sub> + Σ f<sub>r</sub> · logit(w̃<sub>r</sub>),{" "}
            <span className="text-muted-foreground">
              λ<sub>0</sub> = 0, w̃<sub>r</sub> ∈ [0.25, 0.75]
            </span>
          </p>
          <p className="font-mono text-[11px] leading-relaxed text-foreground">
            {result.polity_economy_warning ? (
              <>
                S′<sub>o</sub> = (1 − α) · S<sub>o</sub>{" "}
                <span className="text-amber-600 dark:text-amber-400">
                  (Polity/Economy shrinkage α = {POLITY_ECONOMY_SHRINKAGE_ALPHA.toFixed(2)})
                </span>
              </>
            ) : (
              <>
                S′<sub>o</sub> = (1 − α) · S<sub>o</sub>{" "}
                <span className="text-muted-foreground">
                  (α = 0 for this subject; Polity/Economy uses α ={" "}
                  {POLITY_ECONOMY_SHRINKAGE_ALPHA.toFixed(2)})
                </span>
              </>
            )}
          </p>
          <p className="font-mono text-[11px] leading-relaxed text-foreground">
            P(o) = exp(S′<sub>o</sub>) / Σ<sub>o′</sub> exp(S′<sub>o′</sub>)
          </p>
        </div>

        {/* Real table */}
        <div className="overflow-x-auto rounded-lg border border-border/70 bg-background/80">
          <table className="w-full min-w-[300px] text-left text-xs" data-testid="iet-calc-table">
            <thead className="border-b border-border bg-muted/40 text-[11px] text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-semibold">Option</th>
                <th className="px-3 py-2 font-semibold tabular-nums">
                  S<sub>o</sub>
                </th>
                <th className="px-3 py-2 font-semibold tabular-nums">
                  S′<sub>o</sub>
                </th>
                <th className="px-3 py-2 font-semibold tabular-nums">P(o)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((r) => (
                <tr key={r.option} data-testid={`iet-calc-row-${r.option}`}>
                  <td className="px-3 py-1.5 font-semibold">{r.label}</td>
                  <td className="px-3 py-1.5 font-mono tabular-nums text-muted-foreground">
                    {formatSigned(r.s)}
                  </td>
                  <td className="px-3 py-1.5 font-mono tabular-nums text-muted-foreground">
                    {formatSigned(r.sPrime)}
                  </td>
                  <td
                    className="px-3 py-1.5 font-mono font-semibold tabular-nums"
                    data-testid={`iet-calc-pct-${r.option}`}
                  >
                    {r.pct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Charts grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* (a) Horizontal bars of final % */}
          <div className="rounded-lg border border-border/70 bg-background/80 p-2.5">
            <p className="mb-1.5 text-[11px] font-semibold text-muted-foreground">
              Final Option Distribution P(o)
            </p>
            <svg
              viewBox="0 0 260 96"
              className="w-full h-24"
              role="img"
              aria-label="Final option probability percentages"
            >
              {rows.map((r, idx) => {
                const y = 8 + idx * 22;
                const barW = Math.max(2, (r.pct / 100) * 175);
                const fillClass = r.isRecommended
                  ? "fill-emerald-500"
                  : r.isLowProb
                    ? "fill-rose-500"
                    : "fill-primary/70";
                return (
                  <g key={r.option}>
                    <text
                      x={4}
                      y={y + 12}
                      className="fill-foreground text-[10px] font-semibold"
                    >
                      {r.label}
                    </text>
                    <rect
                      x={34}
                      y={y + 2}
                      width={175}
                      height={12}
                      rx={4}
                      className="fill-muted"
                    />
                    <rect
                      x={34}
                      y={y + 2}
                      width={barW}
                      height={12}
                      rx={4}
                      className={fillClass}
                    />
                    <text
                      x={216}
                      y={y + 12}
                      className="fill-foreground text-[10px] font-mono"
                    >
                      {r.pct}%
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* (b) Diverging bar of aggregated evidence S per option */}
          <div className="rounded-lg border border-border/70 bg-background/80 p-2.5">
            <p className="mb-1.5 text-[11px] font-semibold text-muted-foreground">
              Aggregated Evidence Score S<sub>o</sub>
            </p>
            <svg
              viewBox="0 0 260 96"
              className="w-full h-24"
              role="img"
              aria-label="Diverging evidence scores per option"
            >
              <line
                x1={135}
                y1={4}
                x2={135}
                y2={92}
                className="stroke-border"
                strokeDasharray="2 2"
              />
              {rows.map((r, idx) => {
                const y = 8 + idx * 22;
                const halfMax = 75;
                const len = (Math.abs(r.s) / maxAbsS) * halfMax;
                const x = r.s >= 0 ? 135 : 135 - len;
                return (
                  <g key={r.option}>
                    <text
                      x={4}
                      y={y + 12}
                      className="fill-foreground text-[10px] font-semibold"
                    >
                      {r.label}
                    </text>
                    <rect
                      x={x}
                      y={y + 2}
                      width={Math.max(2, len)}
                      height={12}
                      rx={3}
                      className={r.s >= 0 ? "fill-emerald-500/80" : "fill-rose-500/80"}
                    />
                    <text
                      x={218}
                      y={y + 12}
                      className="fill-muted-foreground text-[10px] font-mono"
                    >
                      {formatSigned(r.s)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* (c) Logit / logistic curve with aggregated points */}
          <div className="rounded-lg border border-border/70 bg-background/80 p-2.5">
            <p className="mb-1.5 text-[11px] font-semibold text-muted-foreground">
              Logit Response Curve σ⁻¹(p) &amp; Option Points
            </p>
            <svg
              viewBox="0 0 270 114"
              className="w-full h-28"
              role="img"
              aria-label="Logistic curve with option evidence points"
            >
              <line x1={30} y1={18} x2={30} y2={98} className="stroke-border" />
              <line x1={30} y1={98} x2={260} y2={98} className="stroke-border" />
              <line
                x1={145}
                y1={18}
                x2={145}
                y2={98}
                className="stroke-border/60"
                strokeDasharray="2 2"
              />
              <polyline
                fill="none"
                points={curvePoints.join(" ")}
                className="stroke-primary/60"
                strokeWidth={1.75}
              />
              {rows.map((r) => {
                const clampedS = Math.max(-3, Math.min(3, r.sPrime));
                const px = 30 + ((clampedS + 3) / 6) * 230;
                const py = 98 - r.p * 80;
                return (
                  <g key={r.option}>
                    <circle
                      cx={px}
                      cy={py}
                      r={4}
                      className={
                        r.isRecommended
                          ? "fill-emerald-500 stroke-background"
                          : r.isLowProb
                            ? "fill-rose-500 stroke-background"
                            : "fill-primary stroke-background"
                      }
                      strokeWidth={1.2}
                    />
                    <text
                      x={px + 5}
                      y={py - 4}
                      className="fill-foreground text-[9px] font-semibold"
                    >
                      {r.option.toUpperCase()}
                    </text>
                  </g>
                );
              })}
              <text x={4} y={24} className="fill-muted-foreground text-[9px]">
                1.0
              </text>
              <text x={4} y={98} className="fill-muted-foreground text-[9px]">
                0.0
              </text>
              <text x={140} y={110} textAnchor="middle" className="fill-muted-foreground text-[9px]">
                S′ = 0
              </text>
            </svg>
          </div>

          {/* (d) Before/after shrinkage comparison ONLY when Polity/Economy shrinkage applied */}
          {result.polity_economy_warning && (
            <div
              className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-2.5"
              data-testid="iet-shrinkage-chart"
            >
              <p className="mb-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                Before vs. After Shrinkage (α = {POLITY_ECONOMY_SHRINKAGE_ALPHA.toFixed(2)})
              </p>
              <svg
                viewBox="0 0 260 96"
                className="w-full h-24"
                role="img"
                aria-label="Before and after Polity/Economy shrinkage comparison"
              >
                <line x1={135} y1={4} x2={135} y2={92} className="stroke-border" />
                {rows.map((r, idx) => {
                  const y = 6 + idx * 22;
                  const halfMax = 75;
                  const lenRaw = (Math.abs(r.s) / maxAbsS) * halfMax;
                  const lenShrunk = (Math.abs(r.sPrime) / maxAbsS) * halfMax;
                  return (
                    <g key={r.option}>
                      <text
                        x={4}
                        y={y + 11}
                        className="fill-foreground text-[10px] font-semibold"
                      >
                        {r.label}
                      </text>
                      <rect
                        x={r.s >= 0 ? 135 : 135 - lenRaw}
                        y={y + 1}
                        width={Math.max(2, lenRaw)}
                        height={6}
                        rx={2}
                        className="fill-muted-foreground/40"
                      />
                      <rect
                        x={r.sPrime >= 0 ? 135 : 135 - lenShrunk}
                        y={y + 9}
                        width={Math.max(2, lenShrunk)}
                        height={6}
                        rx={2}
                        className="fill-amber-500"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Reading this result note */}
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Reading this result:</span>{" "}
          Heuristic guidance based on rule evidence strength, not a guarantee. Elimination
          heuristics are not reliable for every subject (especially Polity &amp; Economy).
        </p>
      </div>
    </details>
  );
}
