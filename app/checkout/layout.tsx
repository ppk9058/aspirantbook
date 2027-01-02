import type { Metadata } from "next"
import { buildMetadata } from "@/lib/seo"

export const metadata: Metadata = buildMetadata({
  title: "Checkout | AspirantBook",
  description: "Complete your secure AspirantBook purchase.",
  canonicalPath: "/checkout",
  titleAbsolute: true,
  isPublished: true,
  isIndexable: false,
  noFollow: true,
})

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
