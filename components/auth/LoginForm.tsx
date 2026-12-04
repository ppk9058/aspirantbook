"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Loader2, Eye, EyeOff } from "lucide-react"
import { useMobileAuth } from "@/components/auth/MobileAuthContext"
import { sanitizeReturnPath } from "@/lib/utils/return-path"
import { TurnstileWidget } from "@/components/security/TurnstileWidget"

interface LoginFormProps {
    onSuccess?: () => void
    isModal?: boolean
    initialCallbackUrl?: string
}

export function LoginForm({ onSuccess, isModal = false, initialCallbackUrl }: LoginFormProps) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [isPending, setIsPending] = useState(false)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [rememberMe, setRememberMe] = useState(false)
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
    const { closeMobileAuth } = useMobileAuth()

    const rawCallback = initialCallbackUrl || (searchParams ? searchParams.get("callbackUrl") : null)
    const safeCallback = rawCallback ? sanitizeReturnPath(rawCallback, "") : ""

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErrorMessage(null)
        setIsPending(true)

        const normalizedEmail = email.trim().toLowerCase()

        try {
            const res = await signIn("credentials", {
                email: normalizedEmail,
                password,
                turnstileToken: turnstileToken || undefined,
                redirect: false,
            })

            if (res?.error) {
                const code = (res as any)?.code || ""
                const errStr = `${res.error} ${code} ${res.url || ""}`
                if (code === "turnstile_failed" || errStr.includes("turnstile_failed")) {
                    setErrorMessage("Security check required. Please complete the CAPTCHA verification.")
                } else if (code === "account_locked" || errStr.includes("account_locked")) {
                    setErrorMessage("Too many failed attempts. Your account has been temporarily locked for 15 minutes. Please try again later or reset your password.")
                } else if (code === "account_deactivated" || errStr.includes("account_deactivated")) {
                    setErrorMessage("Your account has been deactivated. Please contact support.")
                } else {
                    setErrorMessage("Invalid email or password.")
                }
                setIsPending(false)
                return
            }

            // Sync NextAuth SessionProvider and cross-tab broadcasts
            try {
                if (typeof window !== "undefined") {
                    window.dispatchEvent(new Event("storage"))
                    if ("BroadcastChannel" in window) {
                        const bc = new BroadcastChannel("next-auth")
                        bc.postMessage({ event: "session", data: { trigger: "getSession" } })
                        bc.close()
                    }
                }
            } catch {}

            if (onSuccess) {
                onSuccess()
                setIsPending(false)
                return
            }

            if (safeCallback && safeCallback.length > 0) {
                router.push(safeCallback)
                router.refresh()
                return
            }

            // Determine target based on user session role
            const sessionRes = await fetch("/api/auth/session")
            const sessionData = await sessionRes.json().catch(() => null)
            const role = sessionData?.user?.role

            let target = "/dashboard"
            if (role === "ADMIN") {
                target = "/admin"
            } else if (role === "TEACHER") {
                target = "/teacher"
            }

            router.push(target)
            router.refresh()
        } catch {
            setErrorMessage("Something went wrong. Please try again.")
            setIsPending(false)
        }
    }

    return (
        <div className="space-y-4">
            <form method="POST" onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1" htmlFor="email">
                        Email Address
                    </label>
                    <input
                        className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1448d8] dark:text-white disabled:opacity-50"
                        id="email"
                        type="email"
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        disabled={isPending}
                        autoComplete="email"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1" htmlFor="password">
                        Password
                    </label>
                    <div className="relative">
                        <input
                            className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1448d8] dark:text-white pr-10 disabled:opacity-50"
                            id="password"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            disabled={isPending}
                            autoComplete="current-password"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-0.5"
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="rounded border-gray-300 text-[#1448d8] focus:ring-[#1448d8]"
                        />
                        <span className="text-gray-600 dark:text-gray-400">Remember me</span>
                    </label>
                    <Link
                        href={(() => {
                            const params = new URLSearchParams()
                            if (email.trim()) params.set("email", email.trim().toLowerCase())
                            if (safeCallback) params.set("callbackUrl", safeCallback)
                            const qs = params.toString()
                            return `/forgot-password${qs ? `?${qs}` : ""}`
                        })()}
                        data-testid="forgot-password-link"
                        onClick={() => {
                            if (isModal) {
                                closeMobileAuth()
                            }
                        }}
                        className="text-[#1448d8] font-medium hover:underline"
                    >
                        Forgot password?
                    </Link>
                </div>

                {/* Bot protection: Turnstile widget (renders only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set) */}
                <TurnstileWidget
                    onVerify={(token) => setTurnstileToken(token)}
                    onExpire={() => setTurnstileToken(null)}
                />

                <div className="pt-2">
                    <Button
                        type="submit"
                        data-testid="login-submit"
                        className="w-full bg-[#1448d8] hover:bg-[#0f37a8] text-white font-bold py-2.5 rounded-xl transition-all shadow-xs disabled:opacity-60"
                        aria-disabled={isPending}
                        disabled={isPending}
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Signing in...
                            </>
                        ) : (
                            "Sign In"
                        )}
                    </Button>
                </div>

                {errorMessage && (
                    <div
                        data-testid="login-error-message"
                        className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-xs font-medium"
                    >
                        {errorMessage}
                    </div>
                )}
            </form>

            <div className="text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400 pt-1">
                Don&apos;t have an account?{" "}
                <Link
                    href={safeCallback ? `/register?callbackUrl=${encodeURIComponent(safeCallback)}` : "/register"}
                    onClick={() => {
                        if (isModal) closeMobileAuth()
                    }}
                    className="text-[#1448d8] dark:text-blue-400 font-semibold hover:underline"
                >
                    Sign up for free
                </Link>
            </div>
        </div>
    )
}
