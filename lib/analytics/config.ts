export const GA_ID_REGEX = /^G-[A-Z0-9]{6,}$/
export const CLARITY_ID_REGEX = /^[a-z0-9]{8,12}$/i

export interface AnalyticsEnvInput {
  NODE_ENV?: string
  NEXT_PUBLIC_GA_ID?: string
  NEXT_PUBLIC_CLARITY_ID?: string
  NEXT_PUBLIC_ANALYTICS_DEBUG?: string
}

export interface AnalyticsConfig {
  gaId: string | null
  clarityId: string | null
  enabled: boolean
}

export function isValidGaId(id?: string | null): id is string {
  if (!id || typeof id !== "string") return false
  return GA_ID_REGEX.test(id.trim())
}

export function isValidClarityId(id?: string | null): id is string {
  if (!id || typeof id !== "string") return false
  return CLARITY_ID_REGEX.test(id.trim())
}

/**
 * Analytics is disabled in development unless NEXT_PUBLIC_ANALYTICS_DEBUG=1.
 * In production and test environments, it is allowed whenever a valid ID is set.
 */
export function isAnalyticsEnvAllowed(nodeEnv?: string, debugFlag?: string): boolean {
  if (nodeEnv === "development") {
    return debugFlag === "1"
  }
  return true
}

export function getAnalyticsConfig(env: AnalyticsEnvInput = process.env): AnalyticsConfig {
  if (!isAnalyticsEnvAllowed(env.NODE_ENV, env.NEXT_PUBLIC_ANALYTICS_DEBUG)) {
    return { gaId: null, clarityId: null, enabled: false }
  }

  const rawGa = env.NEXT_PUBLIC_GA_ID?.trim()
  const rawClarity = env.NEXT_PUBLIC_CLARITY_ID?.trim()

  const gaId = isValidGaId(rawGa) ? rawGa : null
  const clarityId = isValidClarityId(rawClarity) ? rawClarity : null

  return {
    gaId,
    clarityId,
    enabled: Boolean(gaId || clarityId),
  }
}
