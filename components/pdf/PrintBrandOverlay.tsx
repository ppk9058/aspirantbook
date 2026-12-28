"use client"

import React from "react"

export interface PrintBrandOverlayProps {
  /** Short document title shown on the footer's second line. */
  title: string
}

/**
 * Shared browser-print watermark and promo footer overlay.
 *
 * Renders ONLY in `@media print`:
 * - Reserves bottom page margin (`@page { margin-bottom: 22mm; }`) so the fixed
 *   footer never overlaps printed body content.
 * - Light diagonal watermark on every printed page: `public/aspirant-logo.png`
 *   + `"aspirantbook.com"` at low opacity so text stays readable.
 * - Fixed footer matching the stamped PDF design, pinned to:
 *   "First Ever Elimination Technique Engine - aspirantbook.com/iet"
 */
export function PrintBrandOverlay({ title }: PrintBrandOverlayProps) {
  const safeTitle = (title || "AspirantBook Document").trim().slice(0, 72)

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @page {
              size: A4 portrait;
              margin: 12mm 10mm 22mm 10mm;
            }
            .ab-print-overlay-root {
              display: none;
            }
            @media print {
              body {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                padding-bottom: 20mm !important;
              }
              .ab-print-overlay-root {
                display: block !important;
                position: fixed !important;
                inset: 0 !important;
                width: 100% !important;
                height: 100% !important;
                pointer-events: none !important;
                z-index: 40 !important;
              }
            }
          `,
        }}
      />

      {/* Hidden on screen; appears on every printed page */}
      <div
        aria-hidden="true"
        data-testid="print-brand-overlay"
        className="ab-print-overlay-root pointer-events-none select-none"
      >
        {/* Diagonal Watermark */}
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              transform: "rotate(-35deg)",
              opacity: 0.08,
              display: "flex",
              alignItems: "center",
              gap: "12px",
              whiteSpace: "nowrap",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/aspirant-logo.png"
              alt=""
              style={{ width: "44px", height: "44px", objectFit: "contain" }}
            />
            <span
              style={{
                fontSize: "40px",
                fontWeight: 800,
                color: "#263859",
                letterSpacing: "0.02em",
                fontFamily: "Inter, system-ui, sans-serif",
              }}
            >
              aspirantbook.com
            </span>
          </div>
        </div>

        {/* Fixed Promo Footer (pinned to aspirantbook.com/iet) */}
        <div
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 50,
            background: "#ffffff",
            borderTop: "1px solid #cbd5e1",
            padding: "7px 14px 4px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            fontFamily: "Inter, system-ui, sans-serif",
          }}
        >
          <div style={{ minWidth: 0, lineHeight: 1.35 }}>
            <div style={{ fontSize: "9.5pt", fontWeight: 700, color: "#2e4082" }}>
              First Ever Elimination Technique Engine{"  -  "}
              <a
                href="https://aspirantbook.com/iet"
                style={{
                  color: "#1f8559",
                  textDecoration: "underline",
                  fontWeight: 700,
                }}
              >
                aspirantbook.com/iet
              </a>
            </div>
            <div style={{ fontSize: "8pt", color: "#64748b" }}>
              {safeTitle} | AspirantBook.com
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#1c213b",
              color: "#ffffff",
              borderRadius: "6px",
              padding: "6px 12px",
              fontSize: "9pt",
              fontWeight: 700,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            AspirantBook.com
          </div>
        </div>
      </div>
    </>
  )
}
