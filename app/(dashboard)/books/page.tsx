import { adaptBooksCatalogSeo, SeoJsonLd, buildBreadcrumbListJsonLd, canonicalUrl } from "@/lib/seo"
import BooksCatalogClient from "@/components/books/BooksCatalogClient"
import { getAllBooks } from "@/lib/books/bookService"
import type { Book } from "@/lib/books/types"

// Catalogue is server-rendered via ISR; invalidation happens via revalidatePath("/books")
// and the boot health hook.
export const revalidate = 3600

export const metadata = adaptBooksCatalogSeo().metadata

export default async function BooksPage() {
  let initialBooks: Book[] = []
  let loadError: string | null = null

  try {
    initialBooks = await getAllBooks()
  } catch (error) {
    console.error("[books] failed to load books catalogue on server:", error)
    loadError = "Unable to load eBooks right now. Please try again."
  }

  const booksJsonLd = [
    buildBreadcrumbListJsonLd([
      { name: "Home", url: canonicalUrl("/") },
      { name: "eBooks", url: canonicalUrl("/books") },
    ]),
    ...(initialBooks.length > 0
      ? [
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "UPSC & BPSC Digital eBooks & Study Material",
            numberOfItems: initialBooks.length,
            itemListElement: initialBooks.slice(0, 50).map((b, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              item: {
                "@type": "Book",
                name: b.title,
                url: canonicalUrl(`/books/${b.slug || b.id}`),
                ...(b.author ? { author: { "@type": "Person", name: b.author } } : {}),
                offers: {
                  "@type": "Offer",
                  price: String(typeof b.price === "number" ? b.price : 0),
                  priceCurrency: "INR",
                  availability: "https://schema.org/InStock",
                },
              },
            })),
          },
        ]
      : []),
  ]

  return (
    <>
      <SeoJsonLd schemas={booksJsonLd} />
      <BooksCatalogClient initialBooks={initialBooks} initialError={loadError} />
    </>
  )
}
