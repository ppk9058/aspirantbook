"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import BookStoreHeader from "@/components/books/BookStoreHeader"
import CartDrawer from "@/components/books/CartDrawer"
import EBookReaderModal from "@/components/books/EBookReaderModal"
import BookImageGallery from "@/components/books/BookImageGallery"
import BookCard from "@/components/books/BookCard"
import { BookCartProvider, useBookCart } from "@/lib/books/cartContext"
import { WishlistProvider, useWishlist } from "@/lib/books/wishlistContext"
import { BOOKS_DATA } from "@/lib/books/data"
import { Book } from "@/lib/books/types"
import {
  resolveBookDescription,
  resolveBookGalleryImages,
} from "@/lib/books/iet-ebook-fallback"
import {
  Share2,
  CheckCircle2,
  Download,
  BookOpen,
  Zap,
  ShieldCheck,
  Smartphone,
  Laptop,
  Printer,
  ChevronRight,
  ShoppingCart,
  Check,
} from "lucide-react"

interface BookDetailsClientProps {
  initialBook?: Book | null
  initialRelatedBooks?: Book[]
  slug: string
  hasActivePass?: boolean
}

function BookDetailsContent({
  initialBook,
  initialRelatedBooks,
  slug,
  hasActivePass = false,
}: BookDetailsClientProps) {
  const [book] = useState<Book>(() => {
    if (initialBook) return initialBook
    const local = BOOKS_DATA.find((b) => b.slug === slug || b.id === slug)
    return local || BOOKS_DATA[0]
  })

  const [isReaderModalOpen, setIsReaderModalOpen] = useState(false)
  const [copiedShare, setCopiedShare] = useState(false)

  const { items, addToCart, setIsCartOpen, isOwned: isBookOwned } = useBookCart()
  const { isWishlisted, toggleWishlist } = useWishlist()

  // Ownership comes from the server-derived list (GET /api/books/orders).
  // Active Pass holders also have full read/download access (server-checked).
  const isOwned = isBookOwned(book.id) || Boolean(hasActivePass)

  const isItemInCart = items.some((i) => i.bookId === book.id)

  // Images list for gallery (includes IET sample images fallback if applicable)
  const galleryImages = resolveBookGalleryImages(book)
  const resolvedDescription = resolveBookDescription(book)
  const specificationRows = [
    book.format ? { label: "Format", value: book.format } : null,
    book.pages ? { label: "Pages", value: String(book.pages) } : null,
    book.language ? { label: "Language", value: book.language } : null,
    book.publisher ? { label: "Publisher", value: book.publisher } : null,
    book.edition ? { label: "Edition", value: book.edition } : null,
    book.fileSize ? { label: "File Size", value: book.fileSize } : null,
  ].filter((row): row is { label: string; value: string } => Boolean(row && row.value))

  const productDetailRows =
    book.productDetails && book.productDetails.length > 0
      ? book.productDetails
      : specificationRows

  const highlightsList = (book.highlights && book.highlights.length > 0 ? book.highlights : book.features) ?? []

  const handleAddToCart = () => {
    addToCart(book, 1)
  }

  const handleBuyNow = () => {
    addToCart(book, 1)
    setIsCartOpen(true)
  }

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href)
      setCopiedShare(true)
      setTimeout(() => setCopiedShare(false), 2500)
    }
  }

  const handleDownloadSample = () => {
    if (book.samplePdfUrl) {
      window.open(book.samplePdfUrl, "_blank")
    } else {
      // Stream sample through protected endpoint
      window.open(`/api/books/${book.id}/download?download=true`, "_blank")
    }
  }

  // Related books in the same category (server-provided when available)
  const relatedBooks =
    initialRelatedBooks && initialRelatedBooks.length > 0
      ? initialRelatedBooks
      : BOOKS_DATA.filter(
          (b) => b.id !== book.id && (b.category === book.category || b.subject === book.subject)
        ).slice(0, 4)

  return (
    <div className="min-h-screen bg-[#f1f2f4] dark:bg-slate-950 pb-24">
      {/* Universal Store Header */}
      <BookStoreHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-6">
        {/* Breadcrumb Navigation & Share Button */}
        <div className="flex items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-400 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Link href="/books" className="hover:text-black dark:hover:text-white font-semibold">
              Books
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
            <Link href="/books" className="hover:text-black dark:hover:text-white">
              {book.category}
            </Link>
            {book.subcategory && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                <span className="hover:text-black dark:hover:text-white">{book.subcategory}</span>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
            <span className="font-bold text-gray-900 dark:text-white truncate max-w-xs sm:max-w-md">
              {book.title}
            </span>
          </div>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 font-bold text-xs transition-colors shadow-2xs"
          >
            {copiedShare ? (
              <Check className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-gray-600 dark:text-gray-300" />
            )}
            <span>{copiedShare ? "Copied" : "Share"}</span>
          </button>
        </div>

        {/* ======================================================== */}
        {/* MAIN PRODUCT VIEW: Two Columns (>=1024px)                */}
        {/* ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Gallery with Left Thumbnail Rail + Main Image */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
            <BookImageGallery
              images={galleryImages}
              title={book.title}
              isWishlisted={isWishlisted(book.id)}
              onToggleWishlist={() => toggleWishlist(book.id)}
              showHeart={true}
            />

            {/* Owned (database-verified) informational banner */}
            {isOwned && (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 space-y-1.5">
                <div className="flex items-center gap-2 font-black text-sm">
                  <ShieldCheck className="w-5 h-5 text-emerald-700" />
                  <span>You already own this eBook</span>
                </div>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Instant online access is active. Use Read Online or Download.
                </p>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Metadata, Price, Note, Actions, Stacked Sections */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <div className="space-y-2">
              {book.isBestseller && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Bestseller
                </span>
              )}

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-gray-900 dark:text-white tracking-tight leading-snug">
                {book.title}
              </h1>

              <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                <span>By</span>
                <span className="font-extrabold text-indigo-700 dark:text-indigo-400">{book.author}</span>
                <span>&bull;</span>
                <span className="text-gray-600 dark:text-gray-400">{book.publisher}</span>
              </div>
            </div>

            {/* Price Box */}
            <div className="p-4 sm:p-5 bg-white dark:bg-slate-800 border border-gray-200/90 dark:border-slate-700 rounded-2xl shadow-2xs space-y-3">
              <div className="flex items-baseline gap-3 flex-wrap">
                {book.price !== null && book.price > 0 ? (
                  <>
                    <span className="text-3xl sm:text-4xl font-black text-gray-950 dark:text-white">
                      ₹{book.price.toLocaleString("en-IN")}
                    </span>
                    {(book.mrp || book.originalPrice || 0) > book.price && (
                      <span className="text-base text-gray-600 dark:text-gray-400 line-through">
                        MRP ₹{(book.mrp || book.originalPrice || 0).toLocaleString("en-IN")}
                      </span>
                    )}
                    {book.discountPercent > 0 && (
                      <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                        ({book.discountPercent}% OFF)
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                    Included in AspirantBook Pass
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <CheckCircle2 className="w-3 h-3" />
                  In Stock &bull; Instant Online PDF Access
                </span>
              </div>
            </div>

            {/* Highlighted Note Box */}
            <div className="p-4 bg-gradient-to-r from-sky-50/80 via-white to-indigo-50/80 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 border border-sky-200 dark:border-slate-700 rounded-2xl space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-black text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-sky-600 fill-sky-600" />
                  Instant eBook Access Guaranteed
                </span>
                <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-950/60 px-2 py-0.5 rounded-full">
                  Zero Delivery Wait
                </span>
              </div>

              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                {book.deliveryNote || "Digital PDF only. Instant online access, no physical copy, no shipping."}
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs text-gray-700 dark:text-gray-300 pt-1">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>Phone &amp; Tablet Ready</span>
                </div>
                <div className="flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>Desktop &amp; Web Reader</span>
                </div>
                <div className="flex items-center gap-2">
                  <Printer className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>Printable Notes PDF</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>Lifetime Valid Access</span>
                </div>
              </div>
            </div>

            {/* Primary Buy / Cart / Owned Actions */}
            {hasActivePass && !isBookOwned(book.id) && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 w-fit">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Included in your Pass</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {isOwned ? (
                <>
                  <a
                    href={`/api/books/${book.id}/download?download=true`}
                    download
                    className="min-h-11 py-3 px-4 rounded-xl border-2 border-emerald-600 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-sm active:scale-98"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </a>

                  <Link
                    href={`/books/read/${encodeURIComponent(book.id)}`}
                    className="min-h-11 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-98"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Read Online</span>
                  </Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    data-track="book_action"
                    data-track-action="buy_now"
                    data-track-location="books_detail"
                    className="min-h-11 py-3 px-4 rounded-xl bg-[#c2410c] hover:bg-[#9a3412] text-white font-black text-sm transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-98"
                  >
                    <Zap className="w-4 h-4 fill-white" />
                    <span>Buy Now</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    data-track="book_action"
                    data-track-action="add_to_cart"
                    data-track-location="books_detail"
                    className="min-h-11 py-3 px-4 rounded-xl border-2 border-indigo-700 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-400 dark:text-indigo-300 dark:hover:bg-indigo-950/40 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-sm active:scale-98"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{isItemInCart ? "In Cart (Add More)" : "Add to Cart"}</span>
                  </button>
                </>
              )}
            </div>

            {/* Free Sample Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsReaderModalOpen(true)}
                data-track="book_action"
                data-track-action="read_sample"
                data-track-location="books_detail"
                className="min-h-11 py-2.5 px-3 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-800 dark:text-gray-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-600" />
                <span>Read Free Sample</span>
              </button>

              {book.samplePdfUrl && (
                <button
                  type="button"
                  onClick={handleDownloadSample}
                  data-track="book_action"
                  data-track-action="download_sample"
                  data-track-location="books_detail"
                  className="min-h-11 py-2.5 px-3 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-800 dark:text-gray-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                  <span>Download Sample PDF</span>
                </button>
              )}
            </div>

            {/* ======================================================== */}
            {/* Vertically Stacked Detail Sections (in exact order)      */}
            {/* ======================================================== */}
            <div className="space-y-4">
              {resolvedDescription && (
                <section
                  data-testid="book-section-description"
                  className="bg-white dark:bg-slate-800 border border-gray-200/90 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-3"
                >
                  <h2 className="text-sm sm:text-base font-black text-gray-900 dark:text-white">
                    Description
                  </h2>
                  {book.shortDescription && (
                    <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
                      {book.shortDescription}
                    </p>
                  )}
                  <div className="whitespace-pre-line break-words text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {resolvedDescription}
                  </div>
                </section>
              )}

              {specificationRows.length > 0 && (
                <section
                  data-testid="book-section-specifications"
                  className="bg-white dark:bg-slate-800 border border-gray-200/90 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-3"
                >
                  <h2 className="text-sm sm:text-base font-black text-gray-900 dark:text-white">
                    Specifications
                  </h2>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {specificationRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/40 px-3 py-2"
                      >
                        <dt className="font-bold text-gray-500 dark:text-gray-400">{row.label}</dt>
                        <dd className="font-semibold text-gray-900 dark:text-white">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {productDetailRows.length > 0 && (
                <section
                  data-testid="book-section-product-details"
                  className="bg-white dark:bg-slate-800 border border-gray-200/90 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-3"
                >
                  <h2
                    data-testid="tab-product-details"
                    className="text-sm sm:text-base font-black text-gray-900 dark:text-white"
                  >
                    Product Details
                  </h2>
                  <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-slate-700">
                    <table className="w-full text-left text-xs">
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {productDetailRows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/30">
                            <td className="py-2.5 px-4 font-bold text-gray-500 dark:text-gray-400 w-1/3 bg-gray-50/40 dark:bg-slate-900/30">
                              {row.label}
                            </td>
                            <td className="py-2.5 px-4 font-semibold text-gray-900 dark:text-white">
                              {row.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {book.whoCanBuy && (
                <section
                  data-testid="book-section-who-can-buy"
                  className="bg-white dark:bg-slate-800 border border-gray-200/90 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-2"
                >
                  <h2 className="text-sm sm:text-base font-black text-gray-900 dark:text-white">
                    Who Can Buy
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {book.whoCanBuy}
                  </p>
                </section>
              )}

              {highlightsList.length > 0 && (
                <section
                  data-testid="book-section-highlights"
                  className="bg-white dark:bg-slate-800 border border-gray-200/90 dark:border-slate-700 rounded-2xl p-5 shadow-2xs space-y-3"
                >
                  <h2 className="text-sm sm:text-base font-black text-gray-900 dark:text-white">
                    Highlights
                  </h2>
                  <ul className="space-y-2.5">
                    {highlightsList.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-800 dark:text-gray-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </div>

        {/* More from this author / category row */}
        {relatedBooks.length > 0 && (
          <div className="pt-8 border-t border-gray-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-gray-900 dark:text-white">
                  More from {book.category}
                </h2>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Students who viewed this also explored these recommended eBooks
                </p>
              </div>
              <Link
                href="/books"
                className="text-xs font-bold text-sky-700 dark:text-sky-400 hover:underline min-h-11 inline-flex items-center px-2"
              >
                View all
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {relatedBooks.map((relBook) => (
                <BookCard key={relBook.id} book={relBook} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Bar. Owned books convert the same two buttons. */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 p-3 flex items-center gap-2 shadow-lg safe-area-bottom">
        {isOwned ? (
          <>
            <a
              href={`/api/books/${book.id}/download?download=true`}
              download
              className="flex-1 min-h-11 py-3 px-3 rounded-xl border-2 border-emerald-700 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs flex items-center justify-center gap-1 active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>

            <Link
              href={`/books/read/${encodeURIComponent(book.id)}`}
              className="flex-1 min-h-11 py-3 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs flex items-center justify-center gap-1 shadow-md active:scale-95"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Read Online</span>
            </Link>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleAddToCart}
              data-track="book_action"
              data-track-action="add_to_cart"
              data-track-location="books_detail_sticky"
              className="flex-1 min-h-11 py-3 px-3 rounded-xl border-2 border-indigo-700 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300 font-extrabold text-xs flex items-center justify-center gap-1 active:scale-95"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{isItemInCart ? "In Cart" : "Add to Cart"}</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              data-track="book_action"
              data-track-action="buy_now"
              data-track-location="books_detail_sticky"
              className="flex-1 min-h-11 py-3 px-3 rounded-xl bg-[#c2410c] hover:bg-[#9a3412] text-white font-extrabold text-xs flex items-center justify-center gap-1 shadow-md active:scale-95"
            >
              <Zap className="w-3.5 h-3.5 fill-white" />
              <span>Buy Now</span>
            </button>
          </>
        )}
      </div>

      {/* Sample EBook Reader Modal (Free sample) */}
      <EBookReaderModal
        book={book}
        isOpen={isReaderModalOpen}
        onClose={() => setIsReaderModalOpen(false)}
        initialPageIndex={0}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer />
    </div>
  )
}

export default function BookDetailsClient({
  initialBook,
  initialRelatedBooks,
  slug,
  hasActivePass,
}: BookDetailsClientProps) {
  return (
    <BookCartProvider>
      <WishlistProvider>
        <BookDetailsContent
          initialBook={initialBook}
          initialRelatedBooks={initialRelatedBooks}
          slug={slug}
          hasActivePass={hasActivePass}
        />
      </WishlistProvider>
    </BookCartProvider>
  )
}
