"use client"

import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from "react"
import { useSession } from "next-auth/react"
import { Book, CartItem, SavedItem, Coupon, BookOrder } from "./types"
import { AVAILABLE_COUPONS } from "./data"
import {
  CART_STORAGE_KEY_PREFIX,
  ORDERS_STORAGE_KEY_PREFIX,
  SAVED_STORAGE_KEY_PREFIX,
  getCartStorageKey,
  getOrdersStorageKey,
  getSavedStorageKey,
  parseStoredList,
  readStoredList,
  writeStoredList,
} from "./storageKeys"

// Re-exported so existing importers keep working; the single implementation
// lives in ./storageKeys so it can be unit-tested without React.
export {
  CART_STORAGE_KEY_PREFIX,
  ORDERS_STORAGE_KEY_PREFIX,
  SAVED_STORAGE_KEY_PREFIX,
  getCartStorageKey,
  getOrdersStorageKey,
  getSavedStorageKey,
}

interface CartContextType {
  items: CartItem[]
  savedForLater: SavedItem[]
  appliedCoupon: Coupon | null
  couponDiscount: number
  orders: BookOrder[]
  /** Server-derived (database) owned book ids. Never read from localStorage. */
  ownedBookIds: string[]
  /** "loading" until GET /api/books/orders resolves; "error" if it failed. */
  ordersStatus: "loading" | "ready" | "error"
  isOwned: (bookId: string) => boolean
  isCartOpen: boolean
  setIsCartOpen: (open: boolean) => void
  addToCart: (book: Book, qty?: number) => void
  removeFromCart: (bookId: string) => void
  updateQuantity: (bookId: string, qty: number) => void
  saveForLater: (bookId: string) => void
  moveToCart: (bookId: string) => void
  removeSaved: (bookId: string) => void
  applyCoupon: (code: string) => { success: boolean; message: string }
  removeCoupon: () => void
  clearCart: () => void
  recordCompletedOrder: (order: BookOrder) => void
  placeOrder: (paymentMethod?: string) => BookOrder
  totalCount: number
  totalOriginalPrice: number
  totalPrice: number
  totalDiscount: number
  finalPayable: number
  totalSavings: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const COUPON_STORAGE_KEY = "trillion_book_applied_coupon"

export function BookCartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const userId = session?.user?.id
  const isLoggedIn = status === "authenticated" && Boolean(userId)

  const [items, setItems] = useState<CartItem[]>([])
  const [savedForLater, setSavedForLater] = useState<SavedItem[]>([])
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null)
  const [orders, setOrders] = useState<BookOrder[]>([])
  const [ownedBookIds, setOwnedBookIds] = useState<string[]>([])
  const [ordersStatus, setOrdersStatus] = useState<"loading" | "ready" | "error">("loading")
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)
  const previousUserIdRef = useRef<string | null>(null)

  // Hydrate the cart/saved/coupon cache from localStorage (user-scoped).
  // Orders are only a cache here; the database (GET /api/books/orders) is
  // authoritative and always overwrites them below.
  useEffect(() => {
    try {
      if (isLoggedIn && userId) {
        const userCartKey = getCartStorageKey(userId)
        const storedCart = localStorage.getItem(userCartKey)
        if (storedCart) {
          setItems(parseStoredList<CartItem>(storedCart))
        } else {
          // Check legacy key for migration
          const legacyCart = localStorage.getItem(CART_STORAGE_KEY_PREFIX)
          if (legacyCart) {
            const parsed = parseStoredList<CartItem>(legacyCart)
            if (parsed.length > 0) {
              setItems(parsed)
              localStorage.setItem(userCartKey, legacyCart)
            }
          }
        }

        const userSavedKey = getSavedStorageKey(userId)
        setSavedForLater(readStoredList<SavedItem>(localStorage, userSavedKey))

        const storedCoupon = localStorage.getItem(COUPON_STORAGE_KEY)
        if (storedCoupon) setAppliedCoupon(JSON.parse(storedCoupon) as Coupon)

        const userOrdersKey = getOrdersStorageKey(userId)
        const storedUserOrders = localStorage.getItem(userOrdersKey)
        if (storedUserOrders) {
          setOrders(parseStoredList<BookOrder>(storedUserOrders))
        } else {
          // Migration from legacy un-scoped key if it exists
          const legacyOrders = localStorage.getItem(ORDERS_STORAGE_KEY_PREFIX)
          if (legacyOrders) {
            const parsed = parseStoredList<BookOrder>(legacyOrders)
            if (parsed.length > 0) {
              setOrders(parsed)
              localStorage.setItem(userOrdersKey, legacyOrders)
            }
          }
        }
      } else {
        // Guest users must NEVER see previous or stale user data
        setItems([])
        setSavedForLater([])
        setOrders([])
        setOwnedBookIds([])
        setAppliedCoupon(null)
      }
    } catch (e) {
      console.error("Failed to hydrate book cart:", e)
    } finally {
      setIsHydrated(true)
    }
  }, [isLoggedIn, userId])

  // Owned books + orders come from the DATABASE. localStorage is only a cache:
  // - the server response always replaces what was cached,
  // - ownership (ownedBookIds) is NEVER read from localStorage,
  // - the cache is dropped on logout and on user switch.
  useEffect(() => {
    const previousUserId = previousUserIdRef.current

    if (previousUserId !== (userId ?? null)) {
      if (previousUserId) {
        try {
          localStorage.removeItem(getOrdersStorageKey(previousUserId))
        } catch (e) {
          console.error("Failed to clear cached orders for previous user:", e)
        }
      }
      previousUserIdRef.current = userId ?? null
      setOrders([])
      setOwnedBookIds([])
    }

    if (!isLoggedIn || !userId) {
      setOrders([])
      setOwnedBookIds([])
      setOrdersStatus("ready")
      return
    }

    let cancelled = false
    setOrdersStatus("loading")

    const loadServerOrders = async () => {
      try {
        const res = await fetch("/api/books/orders", {
          cache: "no-store",
          credentials: "same-origin",
          headers: { Accept: "application/json" },
        })
        const json = await res.json().catch(() => null)
        if (cancelled) return

        if (res.status === 401) {
          setOrders([])
          setOwnedBookIds([])
          setOrdersStatus("ready")
          return
        }

        if (!res.ok || !json?.success || !Array.isArray(json.data)) {
          setOrdersStatus("error")
          return
        }

        const serverOrders = json.data as BookOrder[]
        const serverOwned = Array.isArray(json.ownedBookIds)
          ? (json.ownedBookIds as string[])
          : []

        setOrders(serverOrders)
        setOwnedBookIds(serverOwned)
        setOrdersStatus("ready")

        try {
          writeStoredList(localStorage, getOrdersStorageKey(userId), serverOrders)
        } catch (e) {
          console.error("Failed to cache orders:", e)
        }
      } catch (err) {
        if (cancelled) return
        console.error("Failed to load orders from the server:", err)
        setOrdersStatus("error")
      }
    }

    void loadServerOrders()

    return () => {
      cancelled = true
    }
  }, [isLoggedIn, userId])

  // Owned books can never sit in the cart.
  useEffect(() => {
    if (ownedBookIds.length === 0) return
    setItems((prev) => {
      const next = prev.filter((item) => !ownedBookIds.includes(item.bookId))
      return next.length === prev.length ? prev : next
    })
  }, [ownedBookIds])

  // Sync items to localStorage (scoped to logged-in user only)
  useEffect(() => {
    if (!isHydrated) return
    if (isLoggedIn && userId) {
      writeStoredList(localStorage, getCartStorageKey(userId), items)
    }
  }, [items, isHydrated, isLoggedIn, userId])

  // Sync saved items to localStorage (scoped to logged-in user only)
  useEffect(() => {
    if (!isHydrated) return
    if (isLoggedIn && userId) {
      writeStoredList(localStorage, getSavedStorageKey(userId), savedForLater)
    }
  }, [savedForLater, isHydrated, isLoggedIn, userId])

  // Sync orders to localStorage (scoped to logged-in user only)
  useEffect(() => {
    if (!isHydrated) return
    if (isLoggedIn && userId) {
      writeStoredList(localStorage, getOrdersStorageKey(userId), orders)
    }
  }, [orders, isHydrated, isLoggedIn, userId])

  useEffect(() => {
    if (!isHydrated) return
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon))
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY)
      }
    } catch (e) {}
  }, [appliedCoupon, isHydrated])

  // Calculations
  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items])

  const totalOriginalPrice = useMemo(
    () => items.reduce((sum, i) => sum + (i.book.originalPrice ?? i.book.price ?? 0) * i.quantity, 0),
    [items]
  )

  const totalPrice = useMemo(
    () => items.reduce((sum, i) => sum + (i.book.price ?? 0) * i.quantity, 0),
    [items]
  )

  const totalDiscount = useMemo(
    () => Math.max(0, totalOriginalPrice - totalPrice),
    [totalOriginalPrice, totalPrice]
  )

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon) return 0
    if (totalPrice < appliedCoupon.minCartValue) return 0
    if (appliedCoupon.discountType === "PERCENT") {
      return Math.round((totalPrice * appliedCoupon.value) / 100)
    }
    return Math.min(totalPrice, appliedCoupon.value)
  }, [appliedCoupon, totalPrice])

  const finalPayable = useMemo(
    () => Math.max(0, totalPrice - couponDiscount),
    [totalPrice, couponDiscount]
  )

  const totalSavings = useMemo(
    () => totalDiscount + couponDiscount,
    [totalDiscount, couponDiscount]
  )

  // Actions
  const addToCart = (book: Book, qty = 1) => {
    // Ownership is server-derived: an owned eBook can never be added again.
    if (ownedBookIds.includes(book.id)) return
    setItems((prev) => {
      const existing = prev.find((i) => i.bookId === book.id)
      if (existing) {
        return prev.map((i) =>
          i.bookId === book.id ? { ...i, quantity: i.quantity + qty } : i
        )
      }
      return [...prev, { bookId: book.id, book, quantity: qty, addedAt: new Date().toISOString() }]
    })
    // Also remove from savedForLater if it was there
    setSavedForLater((prev) => prev.filter((i) => i.bookId !== book.id))
  }

  const removeFromCart = (bookId: string) => {
    setItems((prev) => prev.filter((i) => i.bookId !== bookId))
  }

  const updateQuantity = (bookId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(bookId)
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.bookId === bookId ? { ...i, quantity: qty } : i))
    )
  }

  const saveForLater = (bookId: string) => {
    const item = items.find((i) => i.bookId === bookId)
    if (!item) return
    setItems((prev) => prev.filter((i) => i.bookId !== bookId))
    setSavedForLater((prev) => {
      if (prev.some((s) => s.bookId === bookId)) return prev
      return [...prev, { bookId, book: item.book, savedAt: new Date().toISOString() }]
    })
  }

  const moveToCart = (bookId: string) => {
    const item = savedForLater.find((s) => s.bookId === bookId)
    if (!item) return
    setSavedForLater((prev) => prev.filter((s) => s.bookId !== bookId))
    addToCart(item.book, 1)
  }

  const removeSaved = (bookId: string) => {
    setSavedForLater((prev) => prev.filter((s) => s.bookId !== bookId))
  }

  const applyCoupon = (code: string) => {
    const trimmed = code.trim().toUpperCase()
    const found = AVAILABLE_COUPONS.find((c) => c.code.toUpperCase() === trimmed)
    if (!found) {
      return { success: false, message: `Coupon code "${code}" is invalid or expired.` }
    }
    if (totalPrice < found.minCartValue) {
      return {
        success: false,
        message: `Min order value for "${found.code}" is ₹${found.minCartValue}. Add ₹${found.minCartValue - totalPrice} more.`,
      }
    }
    setAppliedCoupon(found)
    return { success: true, message: `Coupon "${found.code}" applied! You saved ₹${found.discountType === "PERCENT" ? Math.round((totalPrice * found.value) / 100) : found.value}.` }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
  }

  const clearCart = () => {
    setItems([])
    setAppliedCoupon(null)
  }

  const placeOrder = (paymentMethod = "UPI / Instant NetBanking"): BookOrder => {
    const orderNumber = `AB-ORD-${Math.floor(100000 + Math.random() * 900000)}`
    const newOrder: BookOrder = {
      id: `ord-${Date.now()}`,
      orderNumber,
      date: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      items: [...items],
      originalTotal: totalOriginalPrice,
      discountTotal: totalDiscount,
      couponDiscount,
      finalTotal: finalPayable,
      couponCode: appliedCoupon?.code,
      status: "COMPLETED",
      paymentMethod,
    }

    setOrders((prev) => [newOrder, ...prev])
    clearCart()

    // Sync to server store for Admin Online Bookstore view
    try {
      fetch("/api/books/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      }).catch(() => {})
    } catch (e) {}

    return newOrder
  }

  const recordCompletedOrder = (order: BookOrder) => {
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)])
  }

  const isOwned = (bookId: string) => Boolean(bookId) && ownedBookIds.includes(bookId)

  return (
    <CartContext.Provider
      value={{
        items,
        savedForLater,
        appliedCoupon,
        couponDiscount,
        orders,
        ownedBookIds,
        ordersStatus,
        isOwned,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        saveForLater,
        moveToCart,
        removeSaved,
        applyCoupon,
        removeCoupon,
        clearCart,
        recordCompletedOrder,
        placeOrder,
        totalCount,
        totalOriginalPrice,
        totalPrice,
        totalDiscount,
        finalPayable,
        totalSavings,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useBookCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useBookCart must be used within a BookCartProvider")
  }
  return context
}
