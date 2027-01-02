import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "UPSC Prelims Intelligent Elimination Technique — Free AI Tool + Solved PYQs"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0c4a6e 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(99, 102, 241, 0.25)",
              border: "1px solid rgba(165, 180, 252, 0.45)",
              fontSize: "22px",
              fontWeight: 700,
              color: "#e0e7ff",
            }}
          >
            FREE AI TOOL + SOLVED PYQs
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "#38bdf8" }}>
            AspirantBook
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#f8fafc",
            }}
          >
            UPSC Prelims Intelligent Elimination Technique
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.35,
              color: "#cbd5e1",
              maxWidth: "980px",
            }}
          >
            Master statement-based MCQs, extreme qualifier traps, and +0.67 EV smart guessing with step-by-step worked examples.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(148, 163, 184, 0.25)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#94a3b8",
          }}
        >
          <div>2026–2027 Updated Pattern</div>
          <div style={{ color: "#34d399", fontWeight: 700 }}>aspirantbook.com/iet</div>
        </div>
      </div>
    ),
    { ...size }
  )
}
