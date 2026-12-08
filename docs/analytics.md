# Visitor & Feature Analytics

Visitor analytics uses **Google Analytics 4 (GA4)** and **Microsoft Clarity** on the web app. Both are **OFF by default** and controlled strictly via public environment variables.

> **Mobile (Expo / React Native):** Browser analytics scripts (`gtag.js` and `clarity.ms`) do not run in React Native; `apps/mobile` is unchanged.

## Environment Variables

| Variable | Format | Default | Notes |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_GA_ID` | `G-XXXXXXXXXX` (`/^G-[A-Z0-9]{6,}$/`) | Unset (off) | Invalid or empty values load nothing. |
| `NEXT_PUBLIC_CLARITY_ID` | 8–12 alphanumeric chars (`/^[a-z0-9]{8,12}$/i`) | Unset (off) | Invalid or empty values load nothing. |
| `NEXT_PUBLIC_ANALYTICS_DEBUG` | `"1"` | Unset (off) | Required to enable analytics when `NODE_ENV=development`. |

## Whitelisted Events & Parameters

All custom events go through `trackEvent(name, params)` in `lib/analytics/events.ts`, which drops unknown event names, unknown parameter keys, values longer than 40 characters, and values matching emails, phone numbers, or 6+ digit strings.

| Event Name | Allowed Parameters | Purpose |
| --- | --- | --- |
| `page_view` | `page_path` | Manual SPA route tracking (pathname only, query/hash stripped). |
| `feature_time` | `feature`, `seconds_bucket`, `transport_type` | Visibility-aware active time in buckets (`0-10`, `10-30`, `30-60`, `60-180`, `180-600`, `600+`). |
| `feature_scroll` | `feature`, `depth` | Scroll depth milestones (`25`, `50`, `75`, `100`) once per page. |
| `nav_click` | `item`, `feature` | Sidebar, mobile drawer, and bottom tab navigation clicks (`data-track`). |
| `cta_click` | `location`, `feature` | Landing/header/drawer Get Started CTAs (`data-track`). |
| `book_action` | `action`, `location`, `feature` | Book card & detail actions (`buy_now`, `add_to_cart`, `read_sample`, `download_sample`, `read_online`). |
| `pass_page_view` | `source` | `/pricing` page view (`pricing`) or Pass modal open (`popup`). |
| `buy_pass_click` | `location` | Buy Pass CTA clicks (`pricing`, `popup`, `sidebar`, `iet_gate`, `other`). |
| `checkout_started` | `location`, `item_type` | Razorpay checkout initiation for Pass. |
| `payment_success` | `item_type` | Verified Pass payment completion. |
| `payment_failed` | `reason` | Payment failure/cancellation (`cancelled`, `failed`, `tampered`, `other`). |

## Privacy Rules

1. **Sensitive routes** (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/checkout*`, `/transactions*`, `/admin*`, `/api*`):
   - **No `page_view`**, **no `feature_time`**, and **no `feature_scroll`**.
   - **No Clarity recording**: Clarity does not load on sensitive routes; if started earlier on a non-sensitive route, `clarity("stop")` is called on entry and `clarity("start")` on exit.
2. **No PII or financial details**: User IDs, emails, phone numbers, OTPs, names, order IDs, payment IDs, amounts, coupons, and query strings are never sent.
3. **GA4 privacy flags**: `send_page_view: false`, `anonymize_ip: true`, `allow_google_signals: false`, `allow_ad_personalization_signals: false`.

## Reading the Funnel & Heatmaps

- **GA4 Buy Pass Funnel:** Open **Explore → Funnel exploration** and add steps:
  1. `pass_page_view`
  2. `buy_pass_click`
  3. `checkout_started`
  4. `payment_success`
- **Microsoft Clarity:** Filter **Recordings** and **Heatmaps** by custom tags:
  - `feature` (`home`, `books`, `courses`, `tests`, `pyqs`, `elimination_techniques`, `pass`, `tutorials`, `current_affairs_quizzes`, `qna`, `coding_practice`, `dashboard`, `profile`, `other`)
  - `user_type` (`guest`, `logged_in`, `pass`)
