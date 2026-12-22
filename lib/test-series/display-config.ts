import { getPlatformSetting, setPlatformSetting } from "@/lib/platform-settings"
import {
  normalizeSeriesDisplayConfig,
  seriesDisplayConfigKey,
  type SeriesDisplayConfig,
} from "@/lib/test-series/display-config.shared"

export * from "@/lib/test-series/display-config.shared"

/**
 * Per-series display content for the learner-facing test series page.
 *
 * Stored in the existing `PlatformSetting` key/value table (same store the
 * homepage cards use) under `test-series-display:<seriesId>`. No Prisma schema
 * change is needed, and every series has its own editable copy.
 */

/** Reads the per-series display config, returning defaults for unconfigured series. */
export async function getSeriesDisplayConfig(seriesId: string): Promise<SeriesDisplayConfig> {
  const stored = await getPlatformSetting<unknown>(seriesDisplayConfigKey(seriesId))
  return normalizeSeriesDisplayConfig(stored)
}

/** Validates and persists the per-series display config. */
export async function saveSeriesDisplayConfig(
  seriesId: string,
  raw: unknown,
  updatedBy?: string | null
): Promise<SeriesDisplayConfig> {
  const config = normalizeSeriesDisplayConfig(raw)
  await setPlatformSetting(seriesDisplayConfigKey(seriesId), config, updatedBy ?? null)
  return config
}
