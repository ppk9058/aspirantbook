"use client"

import { useState, useEffect, type ReactNode } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { CheckCheck, Plus, Loader2, ShieldCheck, ArrowRight, AlertCircle, Play, ShoppingCart, Percent } from "lucide-react"
import { useSamePageBuyNow } from "@/lib/payments/useSamePageBuyNow"
import PassPurchaseModal from "@/components/pass/PassPurchaseModal"
import { usePassPurchaseModal } from "@/lib/payments/usePassPurchaseModal"
import { usePassStatus } from "@/lib/auth/usePassStatus"
import CheckoutPolicyLinks from "@/components/legal/CheckoutPolicyLinks"
import { isIndividuallyPriced } from "@/lib/pricing/is-priced"

interface EnrollButtonProps {
    seriesId: string          // slug or id
    seriesTitle?: string
    isFree?: boolean
    price?: number | null
    originalPrice?: number | null
    className?: string
    size?: "sm" | "md" | "lg"
    onEnrolled?: () => void
    hidePolicyLinks?: boolean
    /** Optional secondary CTA rendered beside the primary action (e.g. EXPLORE). */
    secondaryAction?: ReactNode
    /** Discount pill text, e.g. "Discount of 64% applied". Falls back to "Individually Priced". */
    discountLabel?: string | null
}

export default function EnrollButton({
    seriesId,
    seriesTitle,
    isFree = true,
    price = null,
    originalPrice = null,
    className = "",
    size = "md",
    onEnrolled,
    hidePolicyLinks = false,
    secondaryAction,
    discountLabel = null,
}: EnrollButtonProps) {
    const { data: session } = useSession()
    const router = useRouter()
    const { handleBuyNow, isProcessing } = useSamePageBuyNow()

    // Database-backed Pass entitlement (server resolved, never session role).
    const passStatus = usePassStatus()
    const passPending = passStatus.isLoading || passStatus.error

    const [enrolled, setEnrolled] = useState(false)
    const [loading, setLoading] = useState(true)
    const [effectiveIsFree, setEffectiveIsFree] = useState<boolean>(isFree)
    const [effectivePrice, setEffectivePrice] = useState<number | null>(price ?? null)
    const [effectiveOriginalPrice, setEffectiveOriginalPrice] = useState<number | null>(originalPrice ?? null)
    const [enrollError, setEnrollError] = useState<string | null>(null)

    const {
        isOpen: isPassModalOpen,
        openPassModal,
        closePassModal,
    } = usePassPurchaseModal({
        hasActivePass: passStatus.hasActivePass,
        onSuccess: () => {
            setEnrolled(true)
            onEnrolled?.()
        },
    })

    // Update effectiveIsFree / price when props change
    useEffect(() => {
        setEffectiveIsFree(isFree)
    }, [isFree])

    useEffect(() => {
        setEffectivePrice(price ?? null)
    }, [price])

    useEffect(() => {
        setEffectiveOriginalPrice(originalPrice ?? null)
    }, [originalPrice])

    // Check current enrollment and authoritative series flags on mount
    useEffect(() => {
        let isMounted = true
        fetch(`/api/exam/series/enroll?seriesId=${encodeURIComponent(seriesId)}`)
            .then((r) => r.json())
            .then((d) => {
                if (!isMounted) return
                setEnrolled(!!d.enrolled)
                if (d.series) {
                    const serverFree = !!d.series.isFree || !d.series.isPro
                    setEffectiveIsFree(serverFree)
                    if (d.series.price !== undefined) setEffectivePrice(d.series.price ?? null)
                    if (d.series.originalPrice !== undefined) setEffectiveOriginalPrice(d.series.originalPrice ?? null)
                }
            })
            .catch((err) => {
                console.error("[EnrollButton] failed to load enrollment:", err)
                if (isMounted) setEnrollError("Could not load this test series. Please retry.")
            })
            .finally(() => {
                if (isMounted) setLoading(false)
            })

        return () => {
            isMounted = false
        }
    }, [seriesId, session?.user?.id])

    /**
     * Pass holder path: the server re-checks the entitlement from the database
     * (POST /api/exam/series/enroll with enrollType PASS) and then we hand over
     * to the existing test-series / attempt flow.
     */
    const enrollWithPass = async () => {
        if (passPending) return
        setEnrollError(null)
        setLoading(true)
        try {
            const res = await fetch("/api/exam/series/enroll", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ seriesId, enrollType: "PASS" }),
            })
            const json = await res.json().catch(() => null)
            if (!res.ok || !json?.success) {
                throw new Error(json?.error || "Could not open this test series with your Pass.")
            }
            setEnrolled(true)
            onEnrolled?.()
            router.push(`/test-series/${seriesId}`)
        } catch (err: any) {
            console.error("[EnrollButton] pass enrollment failed:", err)
            setEnrollError(err?.message || "Could not open this test series with your Pass.")
        } finally {
            setLoading(false)
        }
    }

    const isPriced = isIndividuallyPriced(effectivePrice)

    const handleEnroll = async (e?: React.MouseEvent<HTMLButtonElement>) => {
        if (enrolled || isProcessing || passPending) return

        if (passStatus.hasActivePass) {
            await enrollWithPass()
            return
        }

        if (isPriced) {
            setEnrollError(null)
            await handleBuyNow(
                {
                    type: "series",
                    id: seriesId,
                    slug: seriesId,
                    title: seriesTitle || `Test Series (${seriesId})`,
                    price: effectivePrice,
                    isFree: false,
                },
                () => {
                    setEnrolled(true)
                    onEnrolled?.()
                    router.refresh()
                },
                {
                    onError: (err) => setEnrollError(err),
                }
            )
            return
        }

        if (!effectiveIsFree) {
            // Unpriced paid series, no Pass: Open Pass Purchase Modal on the SAME page
            openPassModal(e?.currentTarget)
            return
        }

        // Free series enrollment
        await handleBuyNow(
            {
                type: "package",
                id: seriesId,
                slug: seriesId,
                title: `Test Series (${seriesId})`,
                price: "Free",
                isFree: true,
            },
            () => {
                setEnrolled(true)
                onEnrolled?.()
            }
        )
    }

    const sizeClasses = {
        sm: "px-4 py-2 text-xs min-h-[44px]",
        md: "px-6 py-2.5 text-sm min-h-[44px]",
        // Hero CTA: compact (~30% shorter than the former 48px button).
        lg: "px-6 py-1.5 text-sm sm:text-base min-h-[32px]",
    }

    if (loading) {
        return (
            <button
                disabled
                className={`rounded-xl font-bold flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-wait ${sizeClasses[size]} ${className}`}
            >
                <Loader2 className="w-4 h-4 animate-spin" />
                Checking…
            </button>
        )
    }

    if (enrolled) {
        return (
            <button
                onClick={() => router.push("/my-tests")}
                data-testid="series-enrolled-btn"
                className={`rounded-xl font-extrabold flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer transition-all active:scale-[0.98] shadow-md ${sizeClasses[size]} ${className}`}
                aria-label="View in My Tests"
            >
                <CheckCheck className="w-4 h-4 stroke-[2.5]" />
                <span>My Tests</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
        )
    }

    // Paid/priced series while the database pass value is still loading (or failed):
    // render a clean static guest CTA instead of a spinner fallback in SSR HTML.
    if ((!effectiveIsFree || isPriced) && passPending) {
        return (
            <button
                type="button"
                disabled
                aria-busy="true"
                className={`rounded-xl font-bold flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-wait ${sizeClasses[size]} ${className}`}
            >
                {isPriced ? `Unlock (${effectivePrice > 0 ? `₹${effectivePrice.toLocaleString("en-IN")}` : "Pass"})` : "Get Pass"}
            </button>
        )
    }

    const isPassHolder = passStatus.hasActivePass && (!effectiveIsFree || isPriced)
    const showBuyPriced = isPriced && !isPassHolder
    const formattedPrice = isPriced ? `₹${effectivePrice.toLocaleString("en-IN")}` : ""
    const hasStrikePrice =
        isPriced &&
        typeof effectiveOriginalPrice === "number" &&
        effectiveOriginalPrice > effectivePrice
    const discountPercent = hasStrikePrice
        ? Math.round(((effectiveOriginalPrice! - effectivePrice) / effectiveOriginalPrice!) * 100)
        : 0
    const buttonLabel = isProcessing
        ? "Processing…"
        : isPassHolder
        ? "Take Test"
        : showBuyPriced
        ? "Buy Now"
        : effectiveIsFree
        ? "Enroll Free"
        : "Get Pass"

    const hasSecondaryAction = Boolean(secondaryAction)

    const actionButton = (
        <button
            onClick={handleEnroll}
            disabled={isProcessing}
            data-testid={showBuyPriced ? "series-buy-btn" : "series-enroll-btn"}
            data-hydrated="true"
            data-pass-holder={isPassHolder ? "true" : "false"}
            className={`rounded-xl font-extrabold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer bg-[#1448d8] hover:bg-[#0f37a8] text-white shadow-md ${showBuyPriced ? "uppercase tracking-wide" : ""} ${hasSecondaryAction ? "flex-1" : ""} ${sizeClasses[size]} ${className}`}
            aria-label={isProcessing ? "Processing" : buttonLabel}
        >
            {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPassHolder ? (
                <Play className="w-4 h-4 fill-current" />
            ) : showBuyPriced ? (
                <ShoppingCart className="w-4 h-4" />
            ) : effectiveIsFree ? (
                <Plus className="w-4 h-4 stroke-[2.5]" />
            ) : (
                <ShieldCheck className="w-4 h-4" />
            )}
            <span>{buttonLabel}</span>
        </button>
    )

    return (
        <>
            {showBuyPriced ? (
                <div data-testid="series-buy-block" className="flex w-full flex-col gap-2.5 min-w-0">
                    <div
                        data-testid="series-price-display"
                        className="flex flex-wrap items-center gap-x-2.5 gap-y-1"
                    >
                        <span className="text-2xl sm:text-3xl font-black tracking-tight text-teal-600 dark:text-sky-400">
                            {formattedPrice}
                        </span>
                        {hasStrikePrice && (
                            <span className="text-sm sm:text-base font-semibold text-muted-foreground line-through">
                                ₹{effectiveOriginalPrice!.toLocaleString("en-IN")}
                            </span>
                        )}
                        {(discountLabel || discountPercent > 0) ? (
                            <span
                                data-testid="series-discount-pill"
                                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300"
                            >
                                <Percent className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>{discountLabel || `Discount of ${discountPercent}% applied`}</span>
                            </span>
                        ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                                Individually Priced
                            </span>
                        )}
                    </div>
                    <div className="flex flex-wrap items-stretch gap-2.5">
                        {secondaryAction}
                        {actionButton}
                    </div>
                </div>
            ) : (
                <div
                    className={
                        hasSecondaryAction
                            ? "flex w-full flex-wrap items-stretch gap-2.5"
                            : "inline-flex flex-wrap items-center gap-2"
                    }
                >
                    {isPassHolder && isPriced && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                            Included in your Pass
                        </span>
                    )}
                    {secondaryAction}
                    {actionButton}
                </div>
            )}

            {(!effectiveIsFree || isPriced) && !isPassHolder && !hidePolicyLinks && (
                <CheckoutPolicyLinks
                    className="mt-2"
                    prefix={
                        showBuyPriced
                            ? "Purchasing means you agree to our"
                            : "Getting the Pass means you agree to our"
                    }
                />
            )}

            {enrollError && (
                <p role="alert" className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{enrollError}</span>
                </p>
            )}

            {!isPriced && (
                <PassPurchaseModal
                    isOpen={isPassModalOpen}
                    onClose={closePassModal}
                    onSuccess={() => {
                        setEnrolled(true)
                        onEnrolled?.()
                    }}
                />
            )}
        </>
    )
}
