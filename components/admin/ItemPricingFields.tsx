"use client"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { isIndividuallyPriced } from "@/lib/pricing/is-priced"

export interface ItemPricingFieldsProps {
  price: string
  originalPrice: string
  onPriceChange: (value: string) => void
  onOriginalPriceChange: (value: string) => void
  requirePrice?: boolean
  idPrefix?: string
  helperText?: string
}

export function validatePricingInputs(
  priceStr: string,
  originalPriceStr: string,
  options?: { requirePrice?: boolean }
): { valid: boolean; error?: string; price: number | null; originalPrice: number | null } {
  const trimmedPrice = priceStr.trim()
  const trimmedOrig = originalPriceStr.trim()

  const price = trimmedPrice === "" ? null : Number(trimmedPrice)
  const originalPrice = trimmedOrig === "" ? null : Number(trimmedOrig)

  if (options?.requirePrice && (price === null || !Number.isFinite(price) || price < 0)) {
    return {
      valid: false,
      error: "Price (₹) is required and must be 0 or greater.",
      price: null,
      originalPrice: null,
    }
  }

  if (price !== null && (!Number.isFinite(price) || price < 0)) {
    return {
      valid: false,
      error: "Price (₹) must be 0 or greater.",
      price: null,
      originalPrice: null,
    }
  }

  if (originalPrice !== null && (!Number.isFinite(originalPrice) || originalPrice < 0)) {
    return {
      valid: false,
      error: "Original Price (₹) must be 0 or greater.",
      price: null,
      originalPrice: null,
    }
  }

  if (price !== null && originalPrice !== null && originalPrice < price) {
    return {
      valid: false,
      error: "Original Price (₹) must be greater than or equal to Price.",
      price,
      originalPrice,
    }
  }

  return {
    valid: true,
    price: price !== null ? Math.round(price) : null,
    originalPrice: originalPrice !== null ? Math.round(originalPrice) : null,
  }
}

export default function ItemPricingFields({
  price,
  originalPrice,
  onPriceChange,
  onOriginalPriceChange,
  requirePrice = false,
  idPrefix = "item",
  helperText,
}: ItemPricingFieldsProps) {
  const validation = validatePricingInputs(price, originalPrice, { requirePrice })
  const isPriced = isIndividuallyPriced(validation.price)
  const showStrike =
    validation.originalPrice !== null &&
    validation.price !== null &&
    validation.originalPrice > validation.price

  return (
    <div className="rounded-xl border border-border bg-muted/30 p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-foreground">Pricing &amp; Access</span>
        {requirePrice ? (
          <Badge variant="secondary" className="text-xs font-medium">
            Individually priced (Purchase required)
          </Badge>
        ) : isPriced ? (
          <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-medium">
            Individually priced
          </Badge>
        ) : (
          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-medium">
            Pass required
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-price`} className="text-xs font-medium text-foreground">
            Price (₹) {requirePrice ? "*" : "(Optional)"}
          </Label>
          <Input
            id={`${idPrefix}-price`}
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            placeholder={requirePrice ? "e.g. 499" : "Leave blank for Pass access"}
            value={price}
            onChange={(e) => onPriceChange(e.target.value)}
            className="min-h-[44px]"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor={`${idPrefix}-original-price`}
            className="text-xs font-medium text-foreground"
          >
            Original Price (₹, strikethrough)
          </Label>
          <Input
            id={`${idPrefix}-original-price`}
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            placeholder="Optional MRP, e.g. 999"
            value={originalPrice}
            onChange={(e) => onOriginalPriceChange(e.target.value)}
            className="min-h-[44px]"
          />
        </div>
      </div>

      {showStrike && (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <span>Preview:</span>
          <span className="font-semibold text-foreground">
            ₹{validation.price!.toLocaleString("en-IN")}
          </span>
          <span className="line-through text-muted-foreground">
            ₹{validation.originalPrice!.toLocaleString("en-IN")}
          </span>
        </div>
      )}

      {!validation.valid && validation.error && (
        <p className="text-xs font-medium text-destructive">{validation.error}</p>
      )}

      {helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
    </div>
  )
}
