---
name: ui-ux-multisurface
description: Use for a UI/UX audit or priced-item UI fix across the three product surfaces: desktop web (1440x900), mobile web (360x800 and 412x915) and the Expo Android app. Covers the isolated test-DB workflow, priced-vs-unpriced invariants, viewport assertions, evidence capture and the final report format.
---

Read `AGENTS.md` and `.agents/skills/responsive-ui/SKILL.md` first.

## When to use
- A UI/UX audit of the whole product or of a flow that must match on web and Android.
- Any change to priced-item UI (individual Buy vs Pass), checkout CTAs, legal copy or sticky bars.
- A layout bug that only appears on one viewport or one auth state (guest / non-Pass / Pass holder / purchaser).

## Surfaces (always check all three)
| Surface | Size / location | How to check |
| --- | --- | --- |
| Desktop web | 1440x900 | Playwright, `desktop` project or explicit viewport |
| Mobile web | 360x800 primary, 412x915 secondary | Playwright, `isMobile: true`, `hasTouch: true` |
| Android app | Expo React Native, managed workflow: `apps/mobile/` | Read the screen + `apps/mobile/tests`; run `cd apps/mobile && npm test` if touched. There is no `apps/mobile/android/` native directory. |

Key Android files for test-series pricing/access:
- `apps/mobile/src/app/tests/series/[id].tsx` (series detail + sticky bar)
- `apps/mobile/src/components/shell/MobileBottomBar.tsx` (bottom nav)
- `apps/mobile/src/app/(tabs)/pass.tsx` (Pass tab)
- `packages/shared/src/dto/tests.dto.ts` (`ExamSeriesPackageDto`, `ExamSeriesTestItemDto`)

## Safety (never break)
- Test ONLY against the Docker test DB: `npm run test:db:up` (127.0.0.1:54329, `.env.test`).
- Web test server: `PORT=3045 NEXT_DIST_DIR=.next-test npx next dev --hostname 127.0.0.1 --port 3045`.
- Playwright: `BASE_URL=http://127.0.0.1:3045 npx playwright test`.
- Never touch dev/Supabase/prod DB, never `prisma db push`, never commit `.env*`, `.next*`, reports, screenshots or `scripts/.tmp-*`.
- Screenshots/evidence go to `/tmp/ui-ux-evidence` only.
- UI fixes must not change pricing, access, entitlement, payment or fulfilment logic.

## Priced vs unpriced invariants
A series is individually priced when `lib/pricing/is-priced.ts` (`isIndividuallyPriced(price)`) says so.

Priced series, guest / logged-in non-Pass:
- No `Get Pass` pill/button, no PASS promo card, no "Getting the Pass means…" legal text.
- Exactly ONE price display (`data-testid="series-price-display"`, current price + optional strike price).
- Exactly ONE primary Buy CTA (`data-testid="series-buy-btn"`, label "Buy Now"), opens the same-page Razorpay popup via `useSamePageBuyNow` (`type: "series"`).
- Locked test rows show a lock icon + "Buy to unlock" (no price); clicking opens the same series Buy popup.
- "Purchasing means you agree to our …" legal copy appears once, muted, under the hero CTA.
- Mobile sticky bar is not rendered on priced series (it used to leak the Pass pill/legal text).
- Pass holders see "Included in your Pass" + "Take Test"; purchasers see "My Tests"; neither sees a Buy CTA or price block.
- Never render a duplicate right-column price card (`series-card-buy-btn` / `series-individual-price-card`).

Unpriced series (Pass-only):
- Existing Pass UI stays unchanged: hero "Get Pass", PASS promo card, "Getting the Pass means…" legal, locked rows "Unlock with Pass".
- Mobile sticky bar stays visible and must sit clear ABOVE the mobile bottom nav: nav is ~64px + 6px padding + max(12px, safe-area); use `bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))]` or equivalent.

## Multi-viewport verification checklist
For every touched page and auth state, assert:
1. No `Get Pass` / PASS card / Pass legal on priced pages for guest and non-Pass (both text and `body.innerText`).
2. Exactly one price display and one primary Buy CTA on priced pages.
3. Locked rows say "Buy to unlock" and never repeat "Buy ₹…".
4. No overlapping bounding boxes: primary CTA vs Share, sticky bar vs bottom nav, fixed bars vs nav.
5. No horizontal scroll: `document.documentElement.scrollWidth - window.innerWidth <= 1`.
6. No console errors or React hydration errors (`#418`, "hydrat") after hydration. Note Cloudflare Web Analytics beacon (`static.cloudflareinsights.com`) separately — do NOT loosen CSP for it.
7. Unpriced page is unchanged (Get Pass + PASS card + Pass legal + sticky bar above bottom nav).
8. Screenshots saved under `/tmp/ui-ux-evidence/`.
9. Live Razorpay popup click is NOT TESTED unless test keys exist in `.env.test`; state this explicitly.

Hydration rules:
- Never call `new Date()`, `Date.now()`, `Math.random()`, `localStorage` or runtime-default `toLocale*` during render. Use a mounted effect for clocks and format dates in `Asia/Kolkata` with a fixed `Intl.DateTimeFormat` (see `lib/test-series/live-window.ts`, `lib/courses/derive.ts`).

## Commands
```bash
npm run test:db:up
PORT=3045 NEXT_DIST_DIR=.next-test npx next dev --hostname 127.0.0.1 --port 3045
BASE_URL=http://127.0.0.1:3045 npx playwright test tests/e2e/ui-ux-multisurface.spec.ts
npx tsx --test tests/per-item-access.test.ts tests/per-item-fulfilment.test.ts \
  tests/unit/pyq-pass-popup.test.ts tests/unit/pass-purchase-modal.test.ts \
  tests/unit/priced-item-ui.test.ts
npx tsc --noEmit
npm run lint
```

## Final report format
- Per item (A1–A5 / B / C): DONE | PARTIAL | SKIPPED with `file:line`.
- Part B findings table: `severity | page | surface | issue | file:line` (read-only audit; do not fix unless asked).
- Android location (or `NOT FOUND`).
- Branch, commit hashes, PR link.
- Last 10 lines of `tsc`, `git diff --stat`, key diffs.
- Tests: PASS / FAIL / NOT TESTED (Razorpay click, etc.).
- One-line verdict: `SAFE TO MERGE` or `NOT SAFE`.
