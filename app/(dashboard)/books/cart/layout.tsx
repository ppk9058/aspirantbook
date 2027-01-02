import type { Metadata } from "next"
import { buildMetadata } from "@/lib/seo"

export const metadata: Metadata = buildMetadata({
  title: "Your Cart | AspirantBook",
  description: "Review your eBook cart and proceed to secure checkout on AspirantBook.",
  canonicalPath: "/books/cart",
  titleAbsolute: true,
  isPublished: true,
  isIndexable: false,
  noFollow: true,
})

export default function BooksCartLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
