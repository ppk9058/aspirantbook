export type AuthActionType = "enroll" | "buy" | "details" | "login" | "download" | string | null | undefined

/**
 * Google login is a full-page OAuth redirect, so modal `onSuccessCallback`
 * and `enroll`/`buy` post-login actions cannot run after it.
 * For `"download"`, keep Google visible because the download URL is carried in
 * `callbackUrl` via `?autoDownload=...` and resumed automatically after redirect.
 * Unknown `actionType` values (as well as `"login"` / `"details"`) default to `true`.
 */
export function shouldShowGoogleLogin(options?: {
    onSuccessCallback?: ((user: unknown) => void) | null
    actionType?: AuthActionType
}): boolean {
    if (!options) return true
    if (options.actionType === "download") return true
    if (options.onSuccessCallback) return false
    if (options.actionType === "enroll" || options.actionType === "buy") return false
    return true
}
