import fs from "fs/promises"
import path from "path"
import {
  PDFArray,
  PDFDocument,
  PDFName,
  PDFString,
  StandardFonts,
  degrees,
  rgb,
} from "pdf-lib"

export interface PromoFooterItem {
  label: string
  displayUrl: string
  href: string
}

export const PROMO_FOOTER_ROTATION: readonly PromoFooterItem[] = [
  {
    label: "Practice with BPSC Test Series",
    displayUrl: "aspirantbook.com/test-series",
    href: "https://aspirantbook.com/test-series",
  },
  {
    label: "Books for BPSC Preparation",
    displayUrl: "aspirantbook.com/books",
    href: "https://aspirantbook.com/books",
  },
  {
    label: "First Ever Elimination Technique Engine",
    displayUrl: "aspirantbook.com/iet",
    href: "https://aspirantbook.com/iet",
  },
] as const

export const STAMP_METADATA_MARKER = "ab-footer-stamped-v1"
export const FOOTER_MARGIN_PT = 46

export interface StampPdfOptions {
  /** Short title displayed in the footer: "{title} | Page X of Y" */
  title: string
  /** Skip adding a second footer if the PDF already carries our stamp marker. Defaults to true. */
  skipIfAlreadyStamped?: boolean
  /** Optional explicit flag when caller knows the source PDF already has a footer. */
  sourceHasFooter?: boolean
  /** Override logo path (defaults to public/aspirant-logo.png). */
  logoPath?: string
  /** Diagonal watermark text (defaults to "aspirantbook.com"). */
  watermarkText?: string
  /** Light opacity for watermark text & logo (defaults to 0.08). */
  watermarkOpacity?: number
}

export interface StampPdfResult {
  bytes: Uint8Array
  pageCount: number
  alreadyStamped: boolean
  skippedFooter: boolean
  footerRotationApplied: PromoFooterItem[]
}

let cachedLogoBytes: Buffer | null = null

async function loadLogoBytes(customPath?: string): Promise<Buffer | null> {
  if (!customPath && cachedLogoBytes) return cachedLogoBytes
  const resolved = customPath || path.join(process.cwd(), "public", "aspirant-logo.png")
  try {
    const buf = await fs.readFile(resolved)
    if (!customPath) cachedLogoBytes = buf
    return buf
  } catch {
    return null
  }
}

/**
 * Checks whether a PDF document already has an AspirantBook footer stamp marker.
 */
export function hasExistingFooterMarker(doc: PDFDocument): boolean {
  const keywords = doc.getKeywords() || ""
  const subject = doc.getSubject() || ""
  return (
    keywords.includes(STAMP_METADATA_MARKER) ||
    subject.includes(STAMP_METADATA_MARKER) ||
    /AspirantBook\.com\s*\|\s*Page/i.test(subject)
  )
}

function addClickableLinkAnnotation(
  doc: PDFDocument,
  page: ReturnType<PDFDocument["addPage"]>,
  rect: [number, number, number, number],
  url: string
) {
  const linkDict = doc.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: rect,
    Border: [0, 0, 0],
    A: {
      Type: "Action",
      S: "URI",
      URI: PDFString.of(url),
    },
  })
  const linkRef = doc.context.register(linkDict)
  const existingAnnots = page.node.lookup(PDFName.of("Annots"))
  if (existingAnnots instanceof PDFArray) {
    existingAnnots.push(linkRef)
  } else {
    page.node.set(PDFName.of("Annots"), doc.context.obj([linkRef]))
  }
}

function drawRoundedRect(
  page: ReturnType<PDFDocument["addPage"]>,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: ReturnType<typeof rgb>
) {
  // Clean rounded-corner pill using SVG path drawn in pdf-lib coordinates
  const d =
    `M ${r} 0 L ${w - r} 0 Q ${w} 0 ${w} ${r} L ${w} ${h - r} ` +
    `Q ${w} ${h} ${w - r} ${h} L ${r} ${h} Q 0 ${h} 0 ${h - r} ` +
    `L 0 ${r} Q 0 0 ${r} 0 Z`
  page.drawSvgPath(d, {
    x,
    y: y + h,
    color,
  })
}

/**
 * Stamps every page of a PDF with:
 * 1. Light diagonal watermark ("aspirantbook.com" + public/aspirant-logo.png).
 * 2. Reserved bottom margin (never overlaps existing content) with rotating 1-2-3
 *    promo footer matching the approved visual layout, including clickable green
 *    underlined link, "{Title} | Page X of Y", and dark navy "AspirantBook.com" pill.
 *
 * Original input buffer is never mutated.
 */
export async function stampPdfWithWatermarkAndFooter(
  inputBytes: Uint8Array | Buffer,
  options: StampPdfOptions
): Promise<StampPdfResult> {
  const srcDoc = await PDFDocument.load(inputBytes, { ignoreEncryption: true })
  const skipIfAlreadyStamped = options.skipIfAlreadyStamped !== false
  const alreadyStamped = Boolean(options.sourceHasFooter) || hasExistingFooterMarker(srcDoc)
  const pageCount = srcDoc.getPageCount()

  if (alreadyStamped && skipIfAlreadyStamped) {
    return {
      bytes: inputBytes instanceof Uint8Array ? inputBytes : new Uint8Array(inputBytes),
      pageCount,
      alreadyStamped: true,
      skippedFooter: true,
      footerRotationApplied: [],
    }
  }

  // Create a fresh output PDF so every source page can be embedded above the
  // reserved bottom margin without overlapping any existing content.
  const outDoc = await PDFDocument.create()
  const boldFont = await outDoc.embedFont(StandardFonts.HelveticaBold)
  const regularFont = await outDoc.embedFont(StandardFonts.Helvetica)

  const logoBuf = await loadLogoBytes(options.logoPath)
  const logoImage = logoBuf ? await outDoc.embedPng(logoBuf).catch(() => null) : null

  const embeddedPages = await outDoc.embedPdf(srcDoc, srcDoc.getPageIndices())

  // Brand colours matching the reference footer screenshot
  const dividerGrey = rgb(0.81, 0.84, 0.88)
  const navyPromo = rgb(0.18, 0.25, 0.51)
  const greenLink = rgb(0.12, 0.52, 0.35)
  const metaGrey = rgb(0.39, 0.44, 0.51)
  const badgeNavy = rgb(0.11, 0.13, 0.23)
  const watermarkColor = rgb(0.15, 0.22, 0.35)

  const watermarkText = options.watermarkText || "aspirantbook.com"
  const watermarkOpacity = options.watermarkOpacity ?? 0.08
  const safeTitle = (options.title || "AspirantBook Document").replace(/\s+/g, " ").trim().slice(0, 72)

  const appliedPromos: PromoFooterItem[] = []

  for (let i = 0; i < embeddedPages.length; i++) {
    const embedded = embeddedPages[i]
    const pageW = embedded.width
    const pageH = embedded.height
    const outPage = outDoc.addPage([pageW, pageH])

    // 1. Scale original page content slightly to reserve FOOTER_MARGIN_PT at bottom (zero overlap)
    const availH = Math.max(100, pageH - FOOTER_MARGIN_PT)
    const scale = availH / pageH
    const scaledW = pageW * scale
    const offsetX = (pageW - scaledW) / 2

    outPage.drawPage(embedded, {
      x: offsetX,
      y: FOOTER_MARGIN_PT,
      width: scaledW,
      height: availH,
    })

    // 2. Diagonal light watermark ("aspirantbook.com" + logo) centered on page
    const wmSize = Math.max(26, Math.min(44, pageW * 0.068))
    const wmTextW = boldFont.widthOfTextAtSize(watermarkText, wmSize)
    const cx = pageW / 2
    const cy = FOOTER_MARGIN_PT + availH / 2
    const angleDeg = 35
    const rad = (angleDeg * Math.PI) / 180

    if (logoImage) {
      const logoTarget = Math.max(40, Math.min(60, pageW * 0.09))
      const logoDims = logoImage.scaleToFit(logoTarget, logoTarget)
      outPage.drawImage(logoImage, {
        x: cx - (wmTextW / 2 + logoDims.width * 0.85) * Math.cos(rad),
        y: cy - (wmTextW / 2 + logoDims.width * 0.85) * Math.sin(rad) - logoDims.height * 0.25,
        width: logoDims.width,
        height: logoDims.height,
        rotate: degrees(angleDeg),
        opacity: watermarkOpacity,
      })
    }

    outPage.drawText(watermarkText, {
      x: cx - (wmTextW / 2) * Math.cos(rad),
      y: cy - (wmTextW / 2) * Math.sin(rad),
      size: wmSize,
      font: boldFont,
      color: watermarkColor,
      rotate: degrees(angleDeg),
      opacity: watermarkOpacity,
    })

    // 3. Footer (matching attached screenshot)
    const sidePad = Math.max(24, Math.min(36, pageW * 0.055))
    const dividerY = FOOTER_MARGIN_PT - 6

    // Thin grey divider line
    outPage.drawLine({
      start: { x: sidePad, y: dividerY },
      end: { x: pageW - sidePad, y: dividerY },
      thickness: 0.75,
      color: dividerGrey,
    })

    // Right: dark navy rounded box "AspirantBook.com"
    const badgeLabel = "AspirantBook.com"
    const badgeFontSize = 9.5
    const badgeTextW = boldFont.widthOfTextAtSize(badgeLabel, badgeFontSize)
    const badgePadX = 12
    const badgeW = badgeTextW + badgePadX * 2
    const badgeH = 24
    const badgeX = pageW - sidePad - badgeW
    const badgeY = (dividerY - badgeH) / 2

    drawRoundedRect(outPage, badgeX, badgeY, badgeW, badgeH, 5, badgeNavy)
    outPage.drawText(badgeLabel, {
      x: badgeX + badgePadX,
      y: badgeY + 8.5,
      size: badgeFontSize,
      font: boldFont,
      color: rgb(1, 1, 1),
    })

    // Left line 1: Bold navy promo text + " - " + green underlined clickable link
    const promo = PROMO_FOOTER_ROTATION[i % PROMO_FOOTER_ROTATION.length]
    appliedPromos.push(promo)

    const promoFontSize = 8.5
    const line1Y = badgeY + 13
    const promoPrefix = `${promo.label}  -  `
    outPage.drawText(promoPrefix, {
      x: sidePad,
      y: line1Y,
      size: promoFontSize,
      font: boldFont,
      color: navyPromo,
    })

    const prefixW = boldFont.widthOfTextAtSize(promoPrefix, promoFontSize)
    const linkX = sidePad + prefixW + 1.5
    const linkW = boldFont.widthOfTextAtSize(promo.displayUrl, promoFontSize)
    outPage.drawText(promo.displayUrl, {
      x: linkX,
      y: line1Y,
      size: promoFontSize,
      font: boldFont,
      color: greenLink,
    })
    // Underline under green link
    outPage.drawLine({
      start: { x: linkX, y: line1Y - 1.3 },
      end: { x: linkX + linkW, y: line1Y - 1.3 },
      thickness: 0.7,
      color: greenLink,
    })
    // Clickable URI annotation on the green link
    addClickableLinkAnnotation(
      outDoc,
      outPage,
      [linkX, line1Y - 2, linkX + linkW, line1Y + promoFontSize + 1],
      promo.href
    )

    // Left line 2: small grey "{Title} | Page X of Y"
    const metaText = `${safeTitle} | Page ${i + 1} of ${pageCount}`
    outPage.drawText(metaText, {
      x: sidePad,
      y: badgeY + 2.5,
      size: 7.5,
      font: regularFont,
      color: metaGrey,
    })
  }

  // Stamp metadata marker so future runs never double-footer this document
  const existingTitle = srcDoc.getTitle()
  if (existingTitle) outDoc.setTitle(existingTitle)
  else outDoc.setTitle(safeTitle)
  outDoc.setAuthor("AspirantBook.com")
  outDoc.setSubject(`${safeTitle} (${STAMP_METADATA_MARKER})`)
  outDoc.setKeywords([STAMP_METADATA_MARKER, "aspirantbook.com"])

  const outputBytes = await outDoc.save()
  return {
    bytes: outputBytes,
    pageCount,
    alreadyStamped: false,
    skippedFooter: false,
    footerRotationApplied: appliedPromos,
  }
}
