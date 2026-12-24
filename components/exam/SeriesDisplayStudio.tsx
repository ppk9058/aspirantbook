"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react"
import { SeriesJourneyStrip } from "@/components/test-series/SeriesJourneyStrip"
import {
  JOURNEY_ACCENT_OPTIONS,
  JOURNEY_ICON_OPTIONS,
  MAX_JOURNEY_STEPS,
  cloneDefaultSeriesDisplayConfig,
  normalizeSeriesDisplayConfig,
  type JourneyStep,
  type SeriesDisplayConfig,
} from "@/lib/test-series/display-config.shared"

interface SeriesDisplayStudioProps {
  packageId: string
  packageSlug?: string | null
}

function newJourneyStep(index: number): JourneyStep {
  return {
    id: `step-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    badge: "",
    title: "",
    description: "",
    icon: JOURNEY_ICON_OPTIONS[index % JOURNEY_ICON_OPTIONS.length].value,
    accent: index % 2 === 0 ? "blue" : "orange",
  }
}

/**
 * Studio editor for the per-series learner-page content (six-step journey
 * band). Lives inside the Test Series Studio package page and saves to
 * `/api/exam/series/packages/[id]/display-config`.
 */
export default function SeriesDisplayStudio({ packageId, packageSlug }: SeriesDisplayStudioProps) {
  const seriesKey = packageSlug || packageId
  const endpoint = `/api/exam/series/packages/${encodeURIComponent(seriesKey)}/display-config`

  const [config, setConfig] = useState<SeriesDisplayConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [showPreview, setShowPreview] = useState(true)
  const loadRequestRef = useRef(0)

  const loadConfig = useCallback(async () => {
    const requestId = ++loadRequestRef.current
    setLoading(true)
    setLoadError(null)
    try {
      const res = await fetch(endpoint)
      const json = await res.json().catch(() => null)
      if (requestId !== loadRequestRef.current) return
      if (!res.ok || !json?.config) {
        throw new Error(json?.error || `Failed to load landing content (status ${res.status})`)
      }
      setConfig(normalizeSeriesDisplayConfig(json.config))
      setDirty(false)
      setSaveError(null)
    } catch (err: any) {
      if (requestId !== loadRequestRef.current) return
      console.error("[SeriesDisplayStudio] load error:", err)
      setLoadError(err?.message || "Failed to load landing content.")
    } finally {
      if (requestId === loadRequestRef.current) setLoading(false)
    }
  }, [endpoint])

  useEffect(() => {
    void loadConfig()
    // Drop stale responses (e.g. React StrictMode double effect in dev) so a
    // late GET can never overwrite edits the user has already started.
    return () => {
      loadRequestRef.current += 1
    }
  }, [loadConfig])

  const patchJourney = (patch: Partial<SeriesDisplayConfig["journey"]>) => {
    setConfig((prev) => (prev ? { ...prev, journey: { ...prev.journey, ...patch } } : prev))
    setDirty(true)
    setSaveSuccess(null)
  }

  const patchHero = (patch: Partial<SeriesDisplayConfig["hero"]>) => {
    setConfig((prev) => (prev ? { ...prev, hero: { ...prev.hero, ...patch } } : prev))
    setDirty(true)
    setSaveSuccess(null)
  }

  const updateStep = (index: number, patch: Partial<JourneyStep>) => {
    setConfig((prev) => {
      if (!prev) return prev
      const steps = prev.journey.steps.map((step, i) => (i === index ? { ...step, ...patch } : step))
      return { ...prev, journey: { ...prev.journey, steps } }
    })
    setDirty(true)
    setSaveSuccess(null)
  }

  const addStep = () => {
    setConfig((prev) => {
      if (!prev) return prev
      if (prev.journey.steps.length >= MAX_JOURNEY_STEPS) return prev
      return {
        ...prev,
        journey: {
          ...prev.journey,
          steps: [...prev.journey.steps, newJourneyStep(prev.journey.steps.length)],
        },
      }
    })
    setDirty(true)
    setSaveSuccess(null)
  }

  const removeStep = (index: number) => {
    setConfig((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        journey: {
          ...prev.journey,
          steps: prev.journey.steps.filter((_, i) => i !== index),
        },
      }
    })
    setDirty(true)
    setSaveSuccess(null)
  }

  const moveStep = (index: number, direction: "up" | "down") => {
    setConfig((prev) => {
      if (!prev) return prev
      const target = direction === "up" ? index - 1 : index + 1
      if (target < 0 || target >= prev.journey.steps.length) return prev
      const steps = [...prev.journey.steps]
      const tmp = steps[index]
      steps[index] = steps[target]
      steps[target] = tmp
      return { ...prev, journey: { ...prev.journey, steps } }
    })
    setDirty(true)
    setSaveSuccess(null)
  }

  const handleResetDefaults = () => {
    if (!config) return
    const defaults = cloneDefaultSeriesDisplayConfig()
    setConfig({ ...config, journey: defaults.journey })
    setDirty(true)
    setSaveError(null)
    setSaveSuccess("Defaults restored in the editor. Click Save to apply them to this series.")
  }

  const handleSave = async () => {
    if (!config) return
    const emptyStepIndex = config.journey.steps.findIndex((s) => !s.title.trim())
    if (emptyStepIndex !== -1) {
      setSaveError(
        `Step ${emptyStepIndex + 1} has no title. Add a title or remove the step before saving.`
      )
      return
    }

    setSaving(true)
    setSaveError(null)
    setSaveSuccess(null)
    try {
      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.config) {
        throw new Error(json?.error || `Failed to save landing content (status ${res.status})`)
      }
      setConfig(normalizeSeriesDisplayConfig(json.config))
      setDirty(false)
      setSaveSuccess("Saved. The public test series page now shows this content (journey band + header display).")
      setTimeout(() => setSaveSuccess(null), 6000)
    } catch (err: any) {
      console.error("[SeriesDisplayStudio] save error:", err)
      setSaveError(err?.message || "Failed to save landing content.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <section
      data-testid="series-display-studio"
      className="rounded-3xl border border-gray-200 bg-white p-4 shadow-xs dark:border-gray-800 dark:bg-[#0a1628] sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-gray-900 dark:text-white sm:text-lg">
              Landing Page Journey Steps
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              Colorful six-step band embedded on this series&apos; public page (heading, timing
              chips, titles, descriptions, icons, order). Edit, reorder, remove or add steps.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 self-start rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
          aria-pressed={showPreview}
        >
          {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          <span>{showPreview ? "Hide preview" : "Show preview"}</span>
        </button>
      </div>

      {loading && (
        <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-gray-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading landing content…</span>
        </div>
      )}

      {!loading && loadError && (
        <div
          role="alert"
          className="mt-5 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </span>
          <button
            type="button"
            onClick={loadConfig}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-300 px-4 py-2 font-bold hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-950/60"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && !loadError && config && (
        <div className="mt-5 space-y-5">
          {/* Enable toggle */}
          <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-gray-200 bg-gray-50/70 p-3.5 text-xs dark:border-gray-800 dark:bg-white/[0.03]">
            <input
              type="checkbox"
              checked={config.journey.enabled}
              onChange={(e) => patchJourney({ enabled: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded text-[#00A8FF]"
              data-testid="journey-enabled-checkbox"
            />
            <span>
              <span className="block font-bold text-gray-900 dark:text-white">
                Show this journey band on the public test series page
              </span>
              <span className="text-gray-500 dark:text-gray-400">
                Uncheck to hide the entire band for this series without deleting the steps.
              </span>
            </span>
          </label>

          {/* Heading */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="journey-heading"
                className="mb-1 block text-xs font-bold text-gray-700 dark:text-gray-300"
              >
                Heading (dark text)
              </label>
              <input
                id="journey-heading"
                type="text"
                value={config.journey.heading}
                onChange={(e) => patchJourney({ heading: e.target.value })}
                placeholder="One Test. Six Steps to"
                maxLength={140}
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs font-semibold text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="journey-heading-highlight"
                className="mb-1 block text-xs font-bold text-gray-700 dark:text-gray-300"
              >
                Highlighted words (orange underline)
              </label>
              <input
                id="journey-heading-highlight"
                type="text"
                value={config.journey.headingHighlight}
                onChange={(e) => patchJourney({ headingHighlight: e.target.value })}
                placeholder="Smarter Preparation."
                maxLength={140}
                className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs font-semibold text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
              />
            </div>
          </div>

          {/* Hero / header display extras */}
          <div className="space-y-3 rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 dark:border-gray-800 dark:bg-white/[0.02]">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Header &amp; Pricing Display
              </h3>
              <p className="mt-0.5 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">
                Title, hero banner image, star highlights, price and original price are edited via
                the <strong>Edit Package</strong> button on this page. The labels below control the
                hero badges and offer copy. Leave a field empty to hide it.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="hero-ribbon-text"
                  className="mb-1 block text-[11px] font-bold text-gray-600 dark:text-gray-400"
                >
                  Top-left ribbon label
                </label>
                <input
                  id="hero-ribbon-text"
                  type="text"
                  value={config.hero.ribbonText}
                  onChange={(e) => patchHero({ ribbonText: e.target.value })}
                  placeholder="ONLINE"
                  maxLength={24}
                  className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="hero-badge-text"
                  className="mb-1 block text-[11px] font-bold text-gray-600 dark:text-gray-400"
                >
                  Top-right badge label
                </label>
                <input
                  id="hero-badge-text"
                  type="text"
                  value={config.hero.badgeText}
                  onChange={(e) => patchHero({ badgeText: e.target.value })}
                  placeholder="NEW"
                  maxLength={24}
                  className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="hero-discount-label"
                  className="mb-1 block text-[11px] font-bold text-gray-600 dark:text-gray-400"
                >
                  Discount pill text (optional override)
                </label>
                <input
                  id="hero-discount-label"
                  type="text"
                  value={config.hero.discountLabel}
                  onChange={(e) => patchHero({ discountLabel: e.target.value })}
                  placeholder="Auto: Discount of 64% applied"
                  maxLength={80}
                  className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
                />
                <span className="mt-1 block text-[10px] text-gray-400">
                  Leave empty to auto-compute from price and original price.
                </span>
              </div>
              <div>
                <label
                  htmlFor="hero-explore-label"
                  className="mb-1 block text-[11px] font-bold text-gray-600 dark:text-gray-400"
                >
                  Explore button label
                </label>
                <input
                  id="hero-explore-label"
                  type="text"
                  value={config.hero.exploreLabel}
                  onChange={(e) => patchHero({ exploreLabel: e.target.value })}
                  placeholder="EXPLORE"
                  maxLength={24}
                  className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold uppercase text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
                />
                <span className="mt-1 block text-[10px] text-gray-400">
                  Leave empty to hide the Explore button.
                </span>
              </div>
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Steps ({config.journey.steps.length} / {MAX_JOURNEY_STEPS})
              </h3>
              <button
                type="button"
                onClick={addStep}
                disabled={config.journey.steps.length >= MAX_JOURNEY_STEPS}
                data-testid="add-journey-step-btn"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#00A8FF] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0096e6] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
                <span>Add Step</span>
              </button>
            </div>

            {config.journey.steps.length === 0 && (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 p-5 text-center text-xs text-gray-500 dark:border-gray-700 dark:bg-white/[0.02]">
                No steps yet. The journey band is hidden until you add at least one step.
              </div>
            )}

            <ol className="space-y-3">
              {config.journey.steps.map((step, idx) => (
                <li
                  key={step.id}
                  data-testid="journey-step-editor"
                  className="rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 dark:border-gray-800 dark:bg-white/[0.02]"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-black text-gray-900 dark:text-white">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500 text-[11px] font-black text-white tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>Step {idx + 1}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveStep(idx, "up")}
                        disabled={idx === 0}
                        aria-label={`Move step ${idx + 1} up`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 disabled:opacity-30 dark:hover:bg-white/5 dark:hover:text-gray-200"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStep(idx, "down")}
                        disabled={idx === config.journey.steps.length - 1}
                        aria-label={`Move step ${idx + 1} down`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 disabled:opacity-30 dark:hover:bg-white/5 dark:hover:text-gray-200"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        aria-label={`Remove step ${idx + 1}`}
                        data-testid="remove-journey-step-btn"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-red-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`journey-step-${idx}-title`}
                        className="mb-1 block text-[11px] font-bold text-gray-600 dark:text-gray-400"
                      >
                        Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        id={`journey-step-${idx}-title`}
                        type="text"
                        value={step.title}
                        onChange={(e) => updateStep(idx, { title: e.target.value })}
                        placeholder="e.g. Your Rank"
                        maxLength={80}
                        className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`journey-step-${idx}-badge`}
                        className="mb-1 block text-[11px] font-bold text-gray-600 dark:text-gray-400"
                      >
                        Timing / detail chip
                      </label>
                      <input
                        id={`journey-step-${idx}-badge`}
                        type="text"
                        value={step.badge}
                        onChange={(e) => updateStep(idx, { badge: e.target.value })}
                        placeholder="e.g. 3:00 PM or On the Portal"
                        maxLength={40}
                        className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`journey-step-${idx}-description`}
                        className="mb-1 block text-[11px] font-bold text-gray-600 dark:text-gray-400"
                      >
                        Description
                      </label>
                      <textarea
                        id={`journey-step-${idx}-description`}
                        rows={2}
                        value={step.description}
                        onChange={(e) => updateStep(idx, { description: e.target.value })}
                        placeholder="Short line shown under the title"
                        maxLength={300}
                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`journey-step-${idx}-icon`}
                        className="mb-1 block text-[11px] font-bold text-gray-600 dark:text-gray-400"
                      >
                        Icon
                      </label>
                      <select
                        id={`journey-step-${idx}-icon`}
                        value={step.icon}
                        onChange={(e) => updateStep(idx, { icon: e.target.value as JourneyStep["icon"] })}
                        className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
                      >
                        {JOURNEY_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor={`journey-step-${idx}-accent`}
                        className="mb-1 block text-[11px] font-bold text-gray-600 dark:text-gray-400"
                      >
                        Color
                      </label>
                      <select
                        id={`journey-step-${idx}-accent`}
                        value={step.accent}
                        onChange={(e) =>
                          updateStep(idx, { accent: e.target.value as JourneyStep["accent"] })
                        }
                        className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-900 focus:border-[#00A8FF] focus:outline-hidden dark:border-gray-700 dark:bg-[#071d33] dark:text-white"
                      >
                        {JOURNEY_ACCENT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Live preview */}
          {showPreview && (
            <div className="rounded-2xl border border-gray-200 bg-gray-100/70 p-2.5 dark:border-gray-800 dark:bg-slate-950/60 sm:p-3">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                Live preview
              </p>
              {config.journey.enabled && config.journey.steps.some((s) => s.title.trim()) ? (
                <SeriesJourneyStrip config={config.journey} />
              ) : (
                <p className="p-4 text-center text-xs text-gray-500">
                  {config.journey.enabled
                    ? "Add a titled step to see the preview."
                    : "Journey band is disabled — it will not show on the public page."}
                </p>
              )}
            </div>
          )}

          {/* Feedback */}
          {saveError && (
            <div
              role="alert"
              data-testid="series-display-save-error"
              className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}
          {saveSuccess && (
            <div
              role="status"
              data-testid="series-display-save-success"
              className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{saveSuccess}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2.5 border-t border-gray-100 pt-4 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restore default steps</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              data-testid="save-series-display-btn"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00A8FF] to-[#0080ff] px-5 py-2 text-xs font-bold text-white shadow-lg shadow-[#00A8FF]/20 transition-all hover:from-[#0096e6] hover:to-[#0070e6] disabled:cursor-wait disabled:opacity-70"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>{saving ? "Saving…" : dirty ? "Save Changes" : "Save"}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
