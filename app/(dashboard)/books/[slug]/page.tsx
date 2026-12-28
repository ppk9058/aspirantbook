import React, { cache } from "react"
import { Metadata } from "next"
import { auth } from "@/auth"
import { hasActivePass } from "@/lib/auth/entitlements"
import { getAllBooks, getBookBySlug, getBookById, getBookRatingSignals } from "@/lib/books/bookService"
import BookDetailsClient from "@/components/books/BookDetailsClient"
import { adaptBookDetailSeo, buildBookDetailJsonLd, SeoJsonLd } from "@/lib/seo"

interface BookPageProps {
  params: Promise<{ slug: string }>
}

const loadBook = cache(async (slug: string) => {
  return (await getBookBySlug(slug)) || (await getBookById(slug))
})

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { slug } = await params
  const book = await loadBook(slug)

  if (!book) {
    return {
      title: "eBook Not Found | AspirantBook",
      description: "The requested eBook could not be found in our catalogue.",
    }
  }

  return adaptBookDetailSeo(book).metadata
}

export default async function BookDetailsPage({ params }: BookPageProps) {
  const { slug } = await params
  const [book, session, allBooks] = await Promise.all([
    loadBook(slug),
    auth(),
    getAllBooks().catch((error) => {
      console.error("[books/detail] failed to load related books:", error)
      return []
    }),
  ])

  const [passActive, ratingSignals] = await Promise.all([
    session?.user?.id ? hasActivePass(session.user.id) : Promise.resolve(false),
    // Read the stored row, not the mapped book: bookService fills 4.8 / 1 when
    // the database has no rating, which must never reach schema.org.
    book ? getBookRatingSignals(book.slug || slug) : Promise.resolve(null),
  ])

  const relatedBooks = book
    ? allBooks
        .filter((b) => b.id !== book.id && (b.category === book.category || b.subject === book.subject))
        .slice(0, 4)
    : []

  const jsonLd = book ? buildBookDetailJsonLd(book, ratingSignals) : []

  return (
    <>
      <SeoJsonLd schemas={jsonLd} />
      <BookDetailsClient
        initialBook={book}
        initialRelatedBooks={relatedBooks}
        slug={slug}
        hasActivePass={passActive}
      />
    </>
  )
}
