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

  const jsonLd = book
    ? [
        ...buildBookDetailJsonLd(book, ratingSignals),
        ...(book.author
          ? [
              {
                "@context": "https://schema.org",
                "@type": "Person",
                name: book.author,
                jobTitle: "Competitive Exam Educator & Author",
                worksFor: { "@type": "Organization", name: "AspirantBook" },
              },
            ]
          : []),
      ]
    : []

  return (
    <>
      <SeoJsonLd schemas={jsonLd} />
      <BookDetailsClient
        initialBook={book}
        initialRelatedBooks={relatedBooks}
        slug={slug}
        hasActivePass={passActive}
      />
      {book && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
              <h2 className="text-sm font-bold text-foreground">Target Exam Mapping</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Recommended for <strong>{book.category || "UPSC & BPSC"}</strong> aspirants preparing for{" "}
                <strong>{book.subject || "General Studies"}</strong> Prelims &amp; Mains revision cycles (2027).
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
              <h2 className="text-sm font-bold text-foreground">Table of Contents &amp; Sample Preview</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Structured into high-yield chapters, crisp summary tables, and PYQ-linked revision boxes. Instant digital PDF delivery with web, tablet, and mobile reader access.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
              <h2 className="text-sm font-bold text-foreground">Author &amp; Editorial Credentials</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Authored by <strong>{book.author || "AspirantBook Editorial Team"}</strong> and fact-checked against official UPSC &amp; BPSC syllabus standards and recent answer keys.
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  )
}
