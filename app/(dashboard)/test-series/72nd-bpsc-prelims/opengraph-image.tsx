import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "72nd BPSC Prelims Test Series — Bilingual Free Mock & Bihar Special"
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
          background: "linear-gradient(135deg, #064e3b 0%, #115e59 50%, #0f172a 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(16, 185, 129, 0.25)",
              border: "1px solid rgba(110, 231, 183, 0.5)",
              fontSize: "22px",
              fontWeight: 700,
              color: "#d1fae5",
            }}
          >
            2026–2027 UPDATED · BILINGUAL MOCK
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "#6ee7b7" }}>
            AspirantBook
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#f8fafc",
            }}
          >
            72nd BPSC Prelims Test Series &amp; Free Mock
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.35,
              color: "#d1fae5",
              maxWidth: "960px",
            }}
          >
            150-question pattern · 1/3rd negative marking · Bihar Special, History, Science &amp; Budget in Hindi &amp; English.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(209, 250, 229, 0.25)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#a7f3d0",
          }}
        >
          <div>No Login Required for Free 5-Q Diagnostic Mock</div>
          <div style={{ color: "#ffffff", fontWeight: 700 }}>aspirantbook.com/test-series/72nd-bpsc-prelims</div>
        </div>
      </div>
    ),
    { ...size }
  )
}
