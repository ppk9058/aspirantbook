import assert from "node:assert/strict"
import { describe, it } from "node:test"
import fs from "node:fs"
import path from "node:path"

const ROOT = process.cwd()
const read = (rel: string) => fs.readFileSync(path.resolve(ROOT, rel), "utf-8")

describe("test series landing card UI contract", () => {
  const page = read("app/(dashboard)/test-series/[id]/TestSeriesDetailClient.tsx")

  it("renders standalone rounded test cards with the approved card anatomy", () => {
    assert.match(page, /data-testid="series-test-card"/)
    assert.match(page, /formatTestTypeKicker\(test\.testType\)/)
    assert.match(page, /resolveTestCardBullets\(currentSeries\?\.examName, currentSeries\?\.category\)/)
    assert.match(page, /resolveTestCardTitleSize\(test\.title\)/)
    assert.match(page, />Solutions</)
    assert.match(page, />Ranking</)
    assert.doesNotMatch(page, /Solutions Included/)
    assert.doesNotMatch(page, /All India Rankings/)
    assert.match(page, /View Syllabus/)
    assert.match(page, /whitespace-nowrap overflow-hidden text-ellipsis/)
    assert.match(page, /data-testid="series-feature-pills"[^>]*flex-nowrap/)
    assert.match(page, /data-testid="series-card-bottom-row"[^>]*flex-nowrap/)
    assert.match(page, /Questions/)
    assert.match(page, /Marks/)
    assert.match(page, /Mins/)
    assert.match(page, /min-h-\[44px\]/)
  })

  it("removes the hero policy links, Start free test and Share controls", () => {
    assert.doesNotMatch(page, /CheckoutPolicyLinks/)
    assert.doesNotMatch(page, /Start free test/i)
    assert.doesNotMatch(page, /Share2/)
    assert.doesNotMatch(page, /handleShare/)
    assert.doesNotMatch(page, /shareCopied/)
    assert.match(page, /hidePolicyLinks/)
  })
})

describe("test series admin image upload regression (no Unauthorized alert / fake progress)", () => {
  const component = read("components/ui/image-upload.tsx")
  const route = read("app/api/exam/series/upload/route.ts")

  it("uses the server-side public upload endpoint with folder and inline errors", () => {
    assert.match(component, /uploadUrl = "\/api\/exam\/series\/upload"/)
    assert.match(component, /default.*test-series-banners|folder = "test-series-banners"/)
    assert.match(component, /formData\.append\("file", file\)/)
    assert.match(component, /formData\.append\("folder", folder\)/)
    assert.match(component, /role="alert"/)
    assert.match(component, /AlertCircle/)
    assert.doesNotMatch(component, /\/api\/upload\/presigned-url/)
    assert.doesNotMatch(component, /\balert\(/)
    assert.doesNotMatch(component, /uploadProgress/)
  })

  it("route enforces admin/teacher auth, whitelisted folders and public storage", () => {
    assert.match(route, /getCurrentUserContext\(\)/)
    assert.match(route, /user\.role !== "ADMIN" && user\.role !== "TEACHER"/)
    assert.match(route, /test-series-banners/)
    assert.match(route, /test-series-thumbnails/)
    assert.match(route, /storageClass: "public"/)
    assert.match(route, /storeUpload\(/)
    assert.doesNotMatch(route, /\/api\/upload\/presigned-url|generatePresigned/i)
  })

  it("studio modals pass whitelisted folders", () => {
    const edit = read("components/exam/EditPackageModal.tsx")
    const create = read("components/exam/CreateSeriesModal.tsx")
    assert.match(edit, /folder="test-series-thumbnails"/)
    assert.match(edit, /folder="test-series-banners"/)
    assert.match(create, /folder="test-series-banners"/)
  })

  it("compresses uploads to WebP, sets immutable R2 Cache-Control, and loads hero banner directly", () => {
    const uploader = read("components/ui/image-upload.tsx")
    const s3 = read("lib/s3.ts")
    const detail = read("app/(dashboard)/test-series/[id]/TestSeriesDetailClient.tsx")

    assert.match(uploader, /optimizeImageForUpload/)
    assert.match(uploader, /image\/webp/)
    assert.match(uploader, /unoptimized/)
    assert.match(s3, /public, max-age=31536000, immutable/)
    assert.match(detail, /src=\{currentSeries\.bannerUrl\}[\s\S]{0,300}priority[\s\S]{0,120}unoptimized/)
  })
})
