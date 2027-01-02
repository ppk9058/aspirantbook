import { buildSeoPackage, getBaseUrl } from "../core"
import type { SharedSeoOutput } from "../types"

/**
 * Homepage SEO. Canonical is "/" and the title is emitted absolute so the root
 * layout template does not append "| AspirantBook" a second time.
 */
export function adaptHomeSeo(baseUrl?: string): SharedSeoOutput {
  const base = getBaseUrl(baseUrl)
  const canonicalPath = "/"
  const title = "AspirantBook: UPSC & BPSC PYQs, Mock Tests & Notes (2027)"
  const description =
    "Complete UPSC preparation platform and BPSC online test series. Practice official UPSC BPSC PYQs, bilingual mock tests, and notes for 2027 exams."

  return buildSeoPackage(
    {
      title,
      description,
      canonicalPath,
      titleAbsolute: true,
      isPublished: true,
      openGraph: {
        title,
        description,
        type: "website",
        images: [
          {
            url: base ? `${base}/aspirant-logo.jpg` : "/aspirant-logo.jpg",
            width: 1200,
            height: 630,
            alt: "AspirantBook",
          },
        ],
      },
    },
    baseUrl
  )
}
