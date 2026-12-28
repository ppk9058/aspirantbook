"use client"

import React, { useState, useCallback, useMemo } from "react"
import { BookOpen, Heart } from "lucide-react"
import Image from "next/image"
import {
  isLocalBookGalleryImage,
  resolveBookThumbnailSrc,
} from "@/lib/books/iet-ebook-fallback"

export interface BookGalleryProps {
  images: string[]
  title: string
  isWishlisted?: boolean
  onToggleWishlist?: () => void
  showHeart?: boolean
  className?: string
}

export default function BookImageGallery({
  images,
  title,
  isWishlisted = false,
  onToggleWishlist,
  showHeart = true,
  className = "",
}: BookGalleryProps) {
  const displayImages = useMemo(
    () =>
      images && images.length > 0
        ? images
        : ["/images/books/cbse-10-solved-papers.svg"],
    [images]
  )

  const [activeIndex, setActiveIndex] = useState(0)
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set())
  const [failedThumbUrls, setFailedThumbUrls] = useState<Set<string>>(() => new Set())

  const safeIndex =
    activeIndex >= 0 && activeIndex < displayImages.length ? activeIndex : 0
  const rawCurrentImage = displayImages[safeIndex] || displayImages[0]
  const fallbackCandidateIndex = displayImages.findIndex((url) => !failedUrls.has(url))
  const currentImage =
    !failedUrls.has(rawCurrentImage)
      ? rawCurrentImage
      : fallbackCandidateIndex !== -1
        ? displayImages[fallbackCandidateIndex]
        : null

  const handleMainImageError = useCallback(
    (failedSrc: string) => {
      setFailedUrls((prev) => {
        if (prev.has(failedSrc)) return prev
        const next = new Set(prev)
        next.add(failedSrc)
        const nextValidIdx = displayImages.findIndex(
          (url, i) => i !== safeIndex && !next.has(url)
        )
        if (nextValidIdx !== -1) {
          setActiveIndex(nextValidIdx)
        }
        return next
      })
    },
    [displayImages, safeIndex]
  )

  const handleThumbError = useCallback((thumbSrc: string) => {
    setFailedThumbUrls((prev) => {
      if (prev.has(thumbSrc)) return prev
      const next = new Set(prev)
      next.add(thumbSrc)
      return next
    })
  }, [])

  return (
    <div className={`flex flex-col lg:flex-row gap-3 lg:gap-4 items-start ${className}`}>
      {/* Thumbnail Rail: vertical on left at lg+, horizontal strip below main image on mobile */}
      {displayImages.length > 1 && (
        <div
          className="flex lg:flex-col gap-2 shrink-0 max-h-[480px] overflow-x-auto lg:overflow-y-auto no-scrollbar order-2 lg:order-1 w-full lg:w-auto py-1 lg:py-0"
          role="list"
          aria-label="Book preview thumbnails"
        >
          {displayImages.map((imgUrl, idx) => {
            const isActive = idx === safeIndex
            const resolvedThumb = resolveBookThumbnailSrc(imgUrl)
            const thumbSrc = failedThumbUrls.has(resolvedThumb)
              ? "/images/books/cbse-10-solved-papers.svg"
              : resolvedThumb
            return (
              <div key={`${imgUrl}-${idx}`} role="listitem" className="shrink-0">
                <button
                  type="button"
                  data-testid={`book-thumb-${idx}`}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${title}`}
                  aria-pressed={isActive}
                  className={`w-16 h-20 lg:w-16 lg:h-22 rounded-xl p-1 bg-white dark:bg-slate-900 border-2 transition-all flex items-center justify-center overflow-hidden shrink-0 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    isActive
                      ? "border-sky-600 ring-2 ring-sky-200 dark:ring-sky-900"
                      : "border-gray-200 dark:border-slate-700 hover:border-gray-400 opacity-85 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={thumbSrc}
                    alt={`${title} thumbnail ${idx + 1}`}
                    width={64}
                    height={80}
                    unoptimized={isLocalBookGalleryImage(thumbSrc)}
                    onError={() => handleThumbError(resolvedThumb)}
                    className="h-full w-full object-contain"
                  />
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Main Image Stage (no zoom/lightbox) */}
      <div className="flex-1 w-full order-1 lg:order-2">
        <div className="relative aspect-[3/4] w-full max-h-[520px] bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/90 dark:border-slate-700 shadow-sm p-4 flex items-center justify-center overflow-hidden">
          {currentImage ? (
            <Image
              src={currentImage}
              alt={title}
              width={600}
              height={800}
              priority
              sizes="(max-width: 1024px) 92vw, 480px"
              unoptimized={isLocalBookGalleryImage(currentImage)}
              onError={() => handleMainImageError(currentImage)}
              data-testid="book-main-image"
              className="h-full w-full select-none object-contain drop-shadow"
            />
          ) : (
            <div
              data-testid="book-main-image-fallback"
              className="flex flex-col items-center justify-center gap-2 text-center text-gray-500 dark:text-gray-400 p-6"
            >
              <BookOpen className="w-10 h-10 text-gray-400 dark:text-gray-500" />
              <span className="text-sm font-medium">{title}</span>
              <span className="text-xs">Preview unavailable</span>
            </div>
          )}

          {/* Heart / Wishlist Icon in Top Right Corner of Image */}
          {showHeart && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onToggleWishlist?.()
              }}
              className="absolute top-3 right-3 z-20 w-11 h-11 rounded-full bg-white/95 dark:bg-slate-800/95 hover:bg-white dark:hover:bg-slate-800 shadow-md border border-gray-200 dark:border-slate-700 flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
              aria-label="Wishlist toggle"
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  isWishlisted
                    ? "fill-rose-500 text-rose-500"
                    : "text-gray-500 hover:text-rose-500"
                }`}
              />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
