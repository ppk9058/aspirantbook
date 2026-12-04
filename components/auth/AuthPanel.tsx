"use client"

import { useRef, useEffect, useState } from "react"
import { signIn } from "next-auth/react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Loader2, CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react"
import { useMobileAuth } from "@/components/auth/MobileAuthContext"
import { LoginForm } from "@/components/auth/LoginForm"
import BrandLogo from "@/components/brand/BrandLogo"
import { sanitizeReturnPath } from "@/lib/utils/return-path"
import { shouldShowGoogleLogin } from "@/lib/auth/google-visibility"
import { mapOAuthErrorToMessage } from "@/lib/auth/oauth-error-messages"

interface AuthPanelProps {
    isModal?: boolean
    initialCallbackUrl?: string
    onSuccess?: () => void
}

export function AuthPanel({ isModal = false, initialCallbackUrl, onSuccess }: AuthPanelProps) {
    const searchParams = useSearchParams()
    const {
        isOpen,
        step,
        phoneNumber,
        otp,
        countdown,
        isVerifying,
        isSending,
        errorMessage,
        successMessage,
        activeCourse,
        actionType,
        callbackUrl: modalCallbackUrl,
        onSuccessCallback,
        closeMobileAuth,
        setPhoneNumber,
        setStep,
        setErrorMessage,
        handleGetOtp,
        handleResendOtp,
        handleOtpChange,
        handleOtpKeyDown,
        handleOtpPaste,
    } = useMobileAuth()

    const [view, setView] = useState<"mobile" | "password">("mobile")
    const inputRefs = useRef<(HTMLInputElement | null)[]>([])
    const phoneInputRef = useRef<HTMLInputElement | null>(null)

    const rawParamCallback = searchParams ? searchParams.get("callbackUrl") : null
    const rawCallback = initialCallbackUrl || (isModal ? modalCallbackUrl : rawParamCallback) || ""
    const safeCallback = rawCallback ? sanitizeReturnPath(rawCallback, "") : ""

    // OAuth error handling (NextAuth v5 ?error= param)
    const oauthErrorCode = searchParams ? searchParams.get("error") : null
    const oauthErrorMessage = mapOAuthErrorToMessage(oauthErrorCode)

    // Reset to mobile view when modal opens
    useEffect(() => {
        if (isModal && isOpen) {
            setView("mobile")
        }
    }, [isModal, isOpen])

    // Auto-focus phone or first OTP box in mobile view
    useEffect(() => {
        if (view !== "mobile") return
        if (isModal && !isOpen) return
        if (step === "phone") {
            const t = setTimeout(() => phoneInputRef.current?.focus(), 150)
            return () => clearTimeout(t)
        } else if (step === "otp") {
            const t = setTimeout(() => inputRefs.current[0]?.focus(), 150)
            return () => clearTimeout(t)
        }
    }, [view, isModal, isOpen, step])

    const p = String(activeCourse?.price || "").toLowerCase()
    const isFree =
        !activeCourse?.price ||
        p.includes("free") ||
        p === "0" ||
        p === "₹0" ||
        activeCourse?.isFree === true

    const handleGoogleSignIn = () => {
        let targetCallback = safeCallback
        if (!targetCallback && isModal && typeof window !== "undefined") {
            targetCallback = sanitizeReturnPath(
                window.location.pathname + window.location.search,
                "/dashboard"
            )
        }
        signIn("google", { callbackUrl: targetCallback || "/dashboard" })
    }

    const showGoogleLogin =
        !isModal || shouldShowGoogleLogin({ onSuccessCallback, actionType })

    const forgotPasswordHref = (() => {
        const params = new URLSearchParams()
        if (safeCallback) params.set("callbackUrl", safeCallback)
        const qs = params.toString()
        return `/forgot-password${qs ? `?${qs}` : ""}`
    })()

    return (
        <div className="w-full">
            {/* Brand Logo */}
            <div className="flex justify-center mb-5">
                <BrandLogo size="xl" href={isModal ? undefined : "/"} priority />
            </div>

            {view === "mobile" ? (
                <div className="space-y-4">
                    {/* Course Banner Pill (if opened from a course card in modal) */}
                    {isModal && activeCourse && (
                        <div className="p-3 bg-orange-50/70 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/40 rounded-2xl flex items-center justify-between gap-3">
                            <div className="min-w-0 flex-1">
                                <span className="text-[10px] font-black uppercase text-[#F26522] tracking-wider block">
                                    {activeCourse.classTag || "Course Enrollment"}
                                </span>
                                <h4 className="text-xs font-bold text-gray-900 dark:text-white truncate">
                                    {activeCourse.title}
                                </h4>
                            </div>
                            <span
                                className={`text-xs font-black px-2.5 py-1 rounded-lg shrink-0 ${
                                    isFree
                                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                                        : "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                                }`}
                            >
                                {isFree ? "Free" : activeCourse.price || "Paid"}
                            </span>
                        </div>
                    )}

                    {/* Error and Success Notices */}
                    {errorMessage && (
                        <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-600 dark:text-red-400 font-semibold text-center animate-in fade-in">
                            {errorMessage}
                        </div>
                    )}

                    {oauthErrorMessage && (
                        <div 
                            className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-600 dark:text-red-400 font-semibold text-center animate-in fade-in"
                            role="alert"
                            data-testid="oauth-error-message"
                        >
                            {oauthErrorMessage}
                        </div>
                    )}

                    {successMessage && (
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 font-bold text-center flex items-center justify-center gap-2 animate-in fade-in">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>{successMessage}</span>
                        </div>
                    )}

                    {step === "phone" ? (
                        <div className="space-y-4">
                            {/* Continue with Google FIRST (hidden in enroll/buy/callback flows) */}
                            {showGoogleLogin && (
                            <button
                                type="button"
                                data-testid="auth-google-button"
                                onClick={handleGoogleSignIn}
                                className="w-full min-h-[44px] flex items-center justify-center gap-3 py-2.5 px-4 bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-white/10 rounded-xl text-sm font-semibold text-gray-800 dark:text-gray-100 shadow-2xs transition-all cursor-pointer"
                            >
                                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                                    <path
                                        fill="#4285F4"
                                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                                    />
                                    <path
                                        fill="#EA4335"
                                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                                    />
                                </svg>
                                <span>Continue with Google</span>
                            </button>
                            )}

                            {/* Phone Number Input */}
                            <div>
                                <label
                                    htmlFor="auth-mobile-number"
                                    className="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-2"
                                >
                                    Please enter your Mobile Number
                                </label>
                                <div className="flex items-center rounded-xl border-2 border-gray-200 dark:border-gray-700 focus-within:border-[#F26522] focus-within:ring-2 focus-within:ring-[#F26522]/20 transition-all overflow-hidden bg-gray-50/70 dark:bg-gray-800/70 focus-within:bg-white dark:focus-within:bg-gray-900">
                                    <div className="flex items-center gap-1.5 px-3.5 py-3 border-r border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 font-bold text-sm bg-gray-100/60 dark:bg-gray-800 select-none shrink-0">
                                        <span className="text-base" aria-hidden="true">🇮🇳</span>
                                        <span>+91</span>
                                    </div>
                                    <input
                                        id="auth-mobile-number"
                                        ref={phoneInputRef}
                                        type="tel"
                                        inputMode="numeric"
                                        pattern="[0-9]{10}"
                                        maxLength={10}
                                        value={phoneNumber}
                                        onChange={(e) => {
                                            setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
                                            if (errorMessage) setErrorMessage("")
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" && phoneNumber.length === 10) {
                                                handleGetOtp()
                                            }
                                        }}
                                        placeholder="Enter 10-digit mobile number"
                                        className="w-full px-3.5 py-3 text-sm font-semibold text-gray-900 dark:text-white placeholder:text-gray-400 bg-transparent outline-none"
                                    />
                                </div>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1.5 pl-0.5">
                                    We will send an OTP via SMS for instant verification.
                                </p>
                            </div>

                            {/* Get OTP Button */}
                            <button
                                type="button"
                                onClick={handleGetOtp}
                                disabled={phoneNumber.length !== 10 || isSending}
                                className={`w-full min-h-[44px] py-3 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                                    phoneNumber.length === 10 && !isSending
                                        ? "bg-gradient-to-r from-[#F26522] to-[#FF7A38] hover:from-[#E05310] hover:to-[#F26522] text-white shadow-md hover:shadow-lg cursor-pointer transform active:scale-[0.99]"
                                        : "bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                                }`}
                            >
                                <span>{isSending ? "Sending..." : "Get OTP"}</span>
                                {isSending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <ArrowRight className="h-4 w-4" />
                                )}
                            </button>

                            {/* Password / Forgot Password Row */}
                            <div className="flex items-center justify-between text-xs pt-1 px-0.5">
                                <button
                                    type="button"
                                    onClick={() => setView("password")}
                                    className="text-gray-700 dark:text-gray-300 hover:text-[#1448d8] dark:hover:text-blue-400 font-semibold cursor-pointer py-1"
                                >
                                    Log in with Password
                                </button>
                                <Link
                                    href={forgotPasswordHref}
                                    data-testid={isModal ? "modal-forgot-password-link" : "forgot-password-link"}
                                    onClick={() => {
                                        if (isModal) closeMobileAuth()
                                    }}
                                    className="text-[#1448d8] dark:text-blue-400 font-semibold hover:underline py-1"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                        </div>
                    ) : (
                        /* ─── STEP 2: 6-DIGIT OTP FIELD ──────────────────────────── */
                        <div className="space-y-5">
                            <div className="text-center">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-xs font-semibold mb-2">
                                    <span>+91 {phoneNumber}</span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStep("phone")
                                            setErrorMessage("")
                                        }}
                                        disabled={isVerifying}
                                        className="text-[#F26522] hover:underline font-bold ml-1 cursor-pointer disabled:opacity-50"
                                    >
                                        Change
                                    </button>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                                    Enter 6-digit OTP (auto-verifies on completion)
                                </p>
                            </div>

                            {/* 6 Segmented OTP Input Boxes */}
                            <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                                {otp.map((digit, idx) => (
                                    <input
                                        key={idx}
                                        ref={(el) => {
                                            inputRefs.current[idx] = el
                                        }}
                                        type="tel"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        disabled={isVerifying}
                                        aria-label={`OTP digit ${idx + 1}`}
                                        onChange={(e) => handleOtpChange(e.target.value, idx, inputRefs)}
                                        onKeyDown={(e) => handleOtpKeyDown(e, idx, inputRefs)}
                                        onPaste={(e) => handleOtpPaste(e, inputRefs)}
                                        className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-black rounded-2xl border-2 transition-all outline-none ${
                                            digit
                                                ? "border-[#F26522] bg-orange-50/30 dark:bg-orange-950/20 text-gray-900 dark:text-white"
                                                : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:border-[#F26522] focus:bg-white dark:focus:bg-gray-900"
                                        } focus:ring-4 focus:ring-[#F26522]/15`}
                                    />
                                ))}
                            </div>

                            {isVerifying ? (
                                <div className="py-2 flex items-center justify-center gap-2 text-xs font-bold text-[#F26522] animate-pulse">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Verifying OTP &amp; logging in...</span>
                                </div>
                            ) : (
                                <div className="text-center pt-1 text-xs">
                                    {countdown > 0 ? (
                                        <span className="text-gray-400 dark:text-gray-500 font-medium">
                                            Resend OTP in <strong className="text-gray-700 dark:text-gray-300">{countdown}s</strong>
                                        </span>
                                    ) : (
                                        <div className="flex items-center justify-center gap-1">
                                            <span className="text-gray-500 dark:text-gray-400 font-medium">Didn&apos;t receive OTP?</span>
                                            <button
                                                type="button"
                                                onClick={handleResendOtp}
                                                disabled={isSending}
                                                className="text-[#F26522] hover:text-[#E05310] font-extrabold cursor-pointer hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isSending ? "Sending..." : "Resend OTP"}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="bg-gray-50 dark:bg-gray-800/60 rounded-2xl p-3 border border-gray-100 dark:border-gray-800 flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <span>We&apos;ll verify the code sent to your mobile number.</span>
                            </div>
                        </div>
                    )}

                    {/* Bottom Terms */}
                    <p className="text-[11px] text-center text-gray-400 dark:text-gray-500 leading-relaxed pt-3 border-t border-gray-100 dark:border-gray-800">
                        By proceeding, you agree to our{" "}
                        <Link
                            href="/terms"
                            onClick={() => {
                                if (isModal) closeMobileAuth()
                            }}
                            className="underline hover:text-gray-600 dark:hover:text-gray-300"
                        >
                            Terms of Service
                        </Link>{" "}
                        &amp;{" "}
                        <Link
                            href="/privacy"
                            onClick={() => {
                                if (isModal) closeMobileAuth()
                            }}
                            className="underline hover:text-gray-600 dark:hover:text-gray-300"
                        >
                            Privacy Policy
                        </Link>
                        .
                    </p>
                </div>
            ) : (
                /* ─── VIEW B: EMAIL & PASSWORD ───────────────────────────── */
                <div className="space-y-4">
                    <LoginForm
                        isModal={isModal}
                        initialCallbackUrl={safeCallback || undefined}
                        onSuccess={
                            onSuccess ||
                            (isModal
                                ? async () => {
                                      closeMobileAuth()
                                      if (onSuccessCallback) {
                                          const { getSession } = await import("next-auth/react")
                                          const freshSession = await getSession()
                                          onSuccessCallback(freshSession?.user)
                                      } else if (safeCallback) {
                                          window.location.href = safeCallback
                                      }
                                  }
                                : undefined)
                        }
                    />

                    <div className="pt-1 text-center">
                        <button
                            type="button"
                            onClick={() => setView("mobile")}
                            className="text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 cursor-pointer py-1.5 px-3"
                        >
                            Use Mobile Number instead
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
