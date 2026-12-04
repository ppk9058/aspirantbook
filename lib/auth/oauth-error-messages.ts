/**
 * Maps NextAuth v5 error codes from ?error= param to user-facing messages.
 * Used on /login page and auth modals.
 */

export function mapOAuthErrorToMessage(errorCode: string | null): string | null {
  if (!errorCode || errorCode.trim() === "") return null

  // Map specific NextAuth v5 error codes
  switch (errorCode) {
    case "OAuthSignin":
    case "OAuthCallback":
    case "OAuthAccountNotLinked":
    case "Callback":
      return "Google login failed. Please try again or use mobile number / email."
    
    case "AccessDenied":
      return "Access denied. Please use a different account or contact support."
    
    case "Configuration":
      return "Login is temporarily unavailable. Please try again later."
    
    default:
      return "Login failed. Please try again."
  }
}
