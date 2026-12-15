"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import ItemPricingFields, { validatePricingInputs } from "@/components/admin/ItemPricingFields"
import { Loader2, Save, CheckCircle2, AlertCircle } from "lucide-react"

interface IetPricingClientProps {
  initialPrice: number | null
  initialOriginalPrice: number | null
}

export default function IetPricingClient({
  initialPrice,
  initialOriginalPrice,
}: IetPricingClientProps) {
  const [price, setPrice] = useState(
    initialPrice !== null && initialPrice !== undefined ? String(initialPrice) : ""
  )
  const [originalPrice, setOriginalPrice] = useState(
    initialOriginalPrice !== null && initialOriginalPrice !== undefined
      ? String(initialOriginalPrice)
      : ""
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSavedMessage(null)

    const check = validatePricingInputs(price, originalPrice)
    if (!check.valid) {
      setError(check.error || "Invalid pricing")
      return
    }

    setSaving(true)
    try {
      const res = await fetch("/api/admin/iet/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: check.price,
          originalPrice: check.originalPrice,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to save IET pricing")
      }
      setSavedMessage("IET pricing updated successfully.")
    } catch (err: any) {
      setError(err.message || "Failed to save IET pricing")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">IET (Intelligent Elimination Technique) Pricing</CardTitle>
        <CardDescription>
          Configure whether /iet requires an individual purchase or is included with the AspirantBook Pass.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <ItemPricingFields
            idPrefix="iet"
            price={price}
            originalPrice={originalPrice}
            onPriceChange={(v) => {
              setPrice(v)
              setSavedMessage(null)
            }}
            onOriginalPriceChange={(v) => {
              setOriginalPrice(v)
              setSavedMessage(null)
            }}
            helperText="When a price is set (> 0), Pass holders must purchase IET individually after their free quota. Leave blank to include IET in the AspirantBook Pass."
          />

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {savedMessage && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedMessage}</span>
            </div>
          )}

          <Button type="submit" disabled={saving} className="min-h-[44px] w-full sm:w-auto">
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save IET Pricing
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
