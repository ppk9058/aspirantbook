import {
  getPlatformSetting,
  PLATFORM_SETTING_KEYS,
  updatePlatformSettingAtomic,
} from "@/lib/platform-settings";

export interface IetPricingConfig {
  price: number | null;
  originalPrice: number | null;
  updatedAt?: string;
}

export function validateItemPricing(
  price: number | null | undefined,
  originalPrice: number | null | undefined,
  options?: { requirePrice?: boolean }
): { valid: boolean; error?: string; price: number | null; originalPrice: number | null } {
  const normalizedPrice =
    price === undefined || price === null || (typeof price === "number" && Number.isNaN(price))
      ? null
      : Number(price);
  const normalizedOriginal =
    originalPrice === undefined ||
    originalPrice === null ||
    (typeof originalPrice === "number" && Number.isNaN(originalPrice))
      ? null
      : Number(originalPrice);

  if (options?.requirePrice && (normalizedPrice === null || normalizedPrice < 0)) {
    return {
      valid: false,
      error: "Price is required and must be >= 0.",
      price: normalizedPrice,
      originalPrice: normalizedOriginal,
    };
  }

  if (normalizedPrice !== null && (!Number.isFinite(normalizedPrice) || normalizedPrice < 0)) {
    return {
      valid: false,
      error: "Price must be a valid number >= 0.",
      price: normalizedPrice,
      originalPrice: normalizedOriginal,
    };
  }

  if (
    normalizedOriginal !== null &&
    (!Number.isFinite(normalizedOriginal) || normalizedOriginal < 0)
  ) {
    return {
      valid: false,
      error: "Original price must be a valid number >= 0.",
      price: normalizedPrice,
      originalPrice: normalizedOriginal,
    };
  }

  if (
    normalizedPrice !== null &&
    normalizedOriginal !== null &&
    normalizedOriginal < normalizedPrice
  ) {
    return {
      valid: false,
      error: "Original price must be greater than or equal to price.",
      price: normalizedPrice,
      originalPrice: normalizedOriginal,
    };
  }

  return {
    valid: true,
    price: normalizedPrice !== null ? Math.round(normalizedPrice) : null,
    originalPrice: normalizedOriginal !== null ? Math.round(normalizedOriginal) : null,
  };
}

export async function getIetPricing(): Promise<IetPricingConfig> {
  const raw = await getPlatformSetting<Partial<IetPricingConfig>>(PLATFORM_SETTING_KEYS.ietPricing);
  if (!raw || typeof raw !== "object") {
    return { price: null, originalPrice: null };
  }
  const price = typeof raw.price === "number" && Number.isFinite(raw.price) ? raw.price : null;
  const originalPrice =
    typeof raw.originalPrice === "number" && Number.isFinite(raw.originalPrice)
      ? raw.originalPrice
      : null;
  return {
    price,
    originalPrice,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : undefined,
  };
}

export async function setIetPricing(
  input: { price: number | null; originalPrice: number | null },
  updatedBy?: string | null
): Promise<IetPricingConfig> {
  const validated = validateItemPricing(input.price, input.originalPrice);
  if (!validated.valid) {
    throw new Error(validated.error || "Invalid IET pricing");
  }
  return updatePlatformSettingAtomic<IetPricingConfig>(
    PLATFORM_SETTING_KEYS.ietPricing,
    () => ({
      price: validated.price,
      originalPrice: validated.originalPrice,
      updatedAt: new Date().toISOString(),
    }),
    updatedBy
  );
}
