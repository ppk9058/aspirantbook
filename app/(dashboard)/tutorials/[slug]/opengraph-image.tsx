import { ImageResponse } from "next/og"
import { prisma } from "@/lib/prisma"

export const alt = "AspirantBook Interactive Guide & Architecture Tutorial"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  let title = slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
  let badge = "INTERACTIVE GUIDE · 2026–2027"

  try {
    const course = await prisma.course.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
      select: { title: true, technology: true },
    })
    if (course?.title) {
      title = course.title
    }
    if (course?.technology) {
      badge = `${course.technology.toUpperCase()} · 2026–2027 GUIDE`
    }
  } catch (err) {
    console.warn("[og:tutorial] Failed loading course metadata for OG card:", err)
  }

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
          background: "linear-gradient(135deg, #09090b 0%, #1e1b4b 55%, #0f172a 100%)",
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
              background: "rgba(249, 115, 22, 0.22)",
              border: "1px solid rgba(251, 146, 60, 0.55)",
              fontSize: "22px",
              fontWeight: 700,
              color: "#ffedd5",
            }}
          >
            {badge}
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "#38bdf8" }}>
            AspirantBook
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: title.length > 48 ? "50px" : "62px",
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: "#f8fafc",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.35,
              color: "#cbd5e1",
            }}
          >
            Complete 2026–2027 Guide + Architecture, Diagrams &amp; Exam-Ready Notes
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
          <div>Read free interactive notes on AspirantBook</div>
          <div style={{ color: "#34d399", fontWeight: 700 }}>aspirantbook.com/tutorials/{slug}</div>
        </div>
      </div>
    ),
    { ...size }
  )
}
