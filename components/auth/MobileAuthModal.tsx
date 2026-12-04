"use client"

import { Suspense } from "react"
import { X } from "lucide-react"
import { useMobileAuth, triggerMobileAuth, MobileAuthCourseInfo } from "./MobileAuthContext"
import { AuthPanel } from "@/components/auth/AuthPanel"

export { triggerMobileAuth as openMobileAuth }
export type { MobileAuthCourseInfo }

export default function MobileAuthModal() {
    const { isOpen, isVerifying, closeMobileAuth } = useMobileAuth()

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
            onClick={closeMobileAuth}
        >
            <div
                data-testid="mobile-auth-modal"
                className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden relative p-6 sm:p-7"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    type="button"
                    aria-label="Close login modal"
                    onClick={closeMobileAuth}
                    disabled={isVerifying}
                    className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors z-20 cursor-pointer disabled:opacity-50"
                >
                    <X className="h-5 w-5" />
                </button>

                <Suspense fallback={<div className="py-8 text-center text-xs text-gray-400">Loading...</div>}>
                    <AuthPanel isModal={true} />
                </Suspense>
            </div>
        </div>
    )
}
