import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "BPSC & UPSC Previous Year Question Papers (PYQs) — Free PDF & Solved Papers"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image({
  params,
}: {
  params: Promise<{ examId: string }>
}) {
  const { examId } = await params
  const slug = (examId || "exam").toLowerCase()
  const isBpsc = slug === "bpsc"
  const heading = isBpsc
    ? "BPSC Prelims PYQs (1992–2026)"
    : `${examId.replace(/-/g, " ").toUpperCase()} PYQs`
  const subheading = isBpsc
    ? "Free PDF & Solved Papers in Hindi & English — 71st, 70th, 69th Prelims, Bihar Special, History & Science."
    : "Verified previous year question papers with official answer keys, explanations, and CBT practice mode."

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
          background: isBpsc
            ? "linear-gradient(135deg, #064e3b 0%, #0f766e 55%, #0f172a 100%)"
            : "linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #312e81 100%)",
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
              background: "rgba(255, 255, 255, 0.14)",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              fontSize: "22px",
              fontWeight: 700,
              color: "#f8fafc",
            }}
          >
            2026–2027 UPDATED · FREE PDF &amp; SOLVED PAPER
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
            {heading}
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.35,
              color: "#e2e8f0",
              maxWidth: "960px",
            }}
          >
            {subheading}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.2)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#cbd5e1",
          }}
        >
          <div>Topic-wise &amp; Year-wise Solved Archive</div>
          <div style={{ color: "#34d399", fontWeight: 700 }}>aspirantbook.com/pyqs/{slug}</div>
        </div>
      </div>
    ),
    { ...size }
  )
}
