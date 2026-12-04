import { Suspense } from "react"
import { AuthPanel } from "@/components/auth/AuthPanel"

export default function LoginPage() {
    return (
        <div className="min-h-dvh flex items-center justify-center bg-gray-50 dark:bg-slate-950 px-3 sm:px-4 py-6 sm:py-8 box-border w-full overflow-x-hidden">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-800 p-5 sm:p-8 box-border">
                <Suspense fallback={<div className="py-8 text-center text-xs text-gray-400">Loading form...</div>}>
                    <AuthPanel isModal={false} />
                </Suspense>
            </div>
        </div>
    )
}
