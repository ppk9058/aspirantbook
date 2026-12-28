import { adaptBooksCatalogSeo } from "@/lib/seo"
import { getAllBooks } from "@/lib/books/bookService"
import type { Book } from "@/lib/books/types"
import BooksCatalogClient from "@/components/books/BooksCatalogClient"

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

  return <BooksCatalogClient initialBooks={initialBooks} initialError={loadError} />
}
