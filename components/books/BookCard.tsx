"use client"

import React from "react"
import Link from "next/link"
import { Book } from "@/lib/books/types"
import { useBookCart } from "@/lib/books/cartContext"
import { useWishlist } from "@/lib/books/wishlistContext"
import { usePassStatus } from "@/lib/auth/usePassStatus"
import { isIndividuallyPriced } from "@/lib/pricing/is-priced"
import { Star, Plus, Minus, Heart, Zap, ShoppingCart, BookOpen } from "lucide-react"
import Image from "next/image"

interface BookCardProps {
  book: Book
  priority?: boolean
  headingLevel?: "h2" | "h3"
}

export default function BookCard({
  book,
  priority = false,
  headingLevel = "h3",
}: BookCardProps) {
  const { items, addToCart, updateQuantity, setIsCartOpen, isOwned } = useBookCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { hasActivePass } = usePassStatus()

  // Server-derived ownership (GET /api/books/orders), never localStorage.
  // Active Pass holders also have full read/download access to every book.
  const owned = isOwned(book.id)
  const hasPassAccess = !owned && hasActivePass
  const hasAccess = owned || hasActivePass
  const cartItem = items.find((i) => i.bookId === book.id)
  const wishlisted = isWishlisted(book.id)
  const HeadingTag = headingLevel

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(book, 1)
  }

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(book, 1)
    setIsCartOpen(true)
  }

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (cartItem) {
      updateQuantity(book.id, cartItem.quantity + 1)
    }
  }

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (cartItem) {
      updateQuantity(book.id, cartItem.quantity - 1)
    }
  }

  const handleToggleHeart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(book.id)
  }

  return (
    <div className="group relative bg-white dark:bg-slate-800 border border-gray-200/90 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600 rounded-2xl p-3 sm:p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-md">
      {/* Clickable Area linking to Book Details */}
      <Link href={`/books/${book.slug}`} className="block flex-1">
        {/* Book Cover Container */}
        <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-gray-50 dark:bg-slate-900 flex items-center justify-center p-2 mb-3">
          <Image
            src={book.coverImage}
            alt={book.title}
            fill
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
            className="object-contain drop-shadow-md transition-transform duration-200 group-hover:scale-[1.03]"
          />

          {/* Heart / Wishlist Icon in the TOP-RIGHT corner of the image itself */}
          <button
            type="button"
            onClick={handleToggleHeart}
            className="absolute top-1.5 right-1.5 z-20 w-11 h-11 rounded-full bg-white/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 shadow-sm border border-gray-200 dark:border-slate-700 flex items-center justify-center transition-transform active:scale-90"
            title={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-label="Wishlist toggle"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                wishlisted
                  ? "fill-rose-600 text-rose-600"
                  : "text-gray-600 hover:text-rose-600"
              }`}
            />
          </button>
        </div>

        {/* Book Title (2-line clamp) */}
        <HeadingTag className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug min-h-[2.5rem]">
          {book.title}
        </HeadingTag>

        {/* Edition Pill / Badge (gap 8 to 12px from title) */}
        <div className="mt-2 sm:mt-2.5 flex items-center justify-between gap-1">
          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
            {book.edition}
          </span>

        </div>
      </Link>

      {/* Pricing Row (gap 12px scale) */}
      <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-slate-700 flex items-baseline gap-1.5 flex-wrap">
        {hasPassAccess ? (
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            Included in your Pass
          </span>
        ) : isIndividuallyPriced(book.price) ? (
          <>
            <span className="text-sm sm:text-base font-black text-gray-950 dark:text-white">
              ₹{book.price.toLocaleString("en-IN")}
            </span>
            {(book.mrp || book.originalPrice || 0) > book.price && (
              <span className="text-xs text-slate-500 dark:text-slate-400 line-through">
                MRP ₹{(book.mrp || book.originalPrice || 0).toLocaleString("en-IN")}
              </span>
            )}
            {book.discountPercent > 0 && (
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                ({book.discountPercent}% off)
              </span>
            )}
          </>
        ) : (
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            Included in Pass
          </span>
        )}
      </div>

      {/* Action Buttons: owned and Pass-covered books link to the reader instead of selling */}
      {hasAccess ? (
        <Link
          href={`/books/read/${encodeURIComponent(book.id)}`}
          data-testid="book-card-read-online-btn"
          data-track="book_action"
          data-track-action="read_online"
          data-track-location="books_card"
          className="mt-3 pt-2.5 min-h-[44px] w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all active:scale-95 flex items-center justify-center gap-1.5"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>Read Online</span>
        </Link>
      ) : (
      <div className="mt-3 pt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
        {cartItem ? (
          <div
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            className="flex items-center justify-between bg-white dark:bg-slate-800 border-2 border-indigo-600 rounded-xl px-1 py-0.5 shadow-sm min-h-[44px]"
          >
            <button
              type="button"
              onClick={handleDecrement}
              aria-label="Decrease quantity"
              className="w-10 h-10 flex items-center justify-center text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded font-bold"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-black text-indigo-950 dark:text-indigo-200 px-1">
              {cartItem.quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              aria-label="Increase quantity"
              className="w-10 h-10 flex items-center justify-center text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            data-testid="book-card-add-to-cart-btn"
            data-track="book_action"
            data-track-action="add_to_cart"
            data-track-location="books_card"
            onClick={handleAdd}
            className="w-full min-h-[44px] sm:min-h-[40px] px-2.5 rounded-xl border-2 border-indigo-700 bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-extrabold text-xs transition-all shadow-2xs active:scale-95 flex items-center justify-center gap-1"
          >
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
            <span>Add to Cart</span>
          </button>
        )}

        <button
          type="button"
          data-testid="book-card-buy-now-btn"
          data-track="book_action"
          data-track-action="buy_now"
          data-track-location="books_card"
          onClick={handleBuyNow}
          className="w-full min-h-[44px] sm:min-h-[40px] px-2.5 rounded-xl bg-[#c2410c] hover:bg-[#9a3412] text-white font-black text-xs transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1"
        >
          <Zap className="w-3.5 h-3.5 fill-white shrink-0" />
          <span>Buy Now</span>
        </button>
      </div>
      )}
    </div>
  )
}
