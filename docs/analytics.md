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
| `pyq_study_action` | `action`, `feature`, `paper`, `surface`, `detail` | PYQ study engagement: `select_option`, `reset_option`, `toggle_solution`, `probable_mcq_select`, `toggle_mode`, `search`, `filter_section`, `reset_filters`, `jump`, `reset_all`, `share`, `print`, `set_completed`. `surface` is `solved_paper` or `practice_set`; `paper` is `70th` or `71st`; `detail` is a short non-PII label (question number, section code, `set_1`, `valid`, `copied`). |
| `test_series_click` | `location`, `feature` | Recommended test-series promo card clicks from `solved_paper_mid`, `solved_paper_sidebar`, or `practice_set_mid`. |

### PYQ Engagement Events

The 70th/71st BPSC solved papers and their 30 practice sets call `pyq_study_action` only when the user performs an action. Search queries, selected option text, and correctness are never sent; only short fixed labels (for example `q_42`, `section_A`, `valid`) are sent. The practice-set `set_completed` event fires once per set when every scorable question has an attempt and resets if the user clears the set.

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
- **BPSC PYQ → Test Series funnel:** Create a second exploration (or Looker Studio scorecard) with:
  1. Page view on `/pyqs/70th-bpsc-prelims-solved`, `/pyqs/71st-bpsc-prelims-solved`, or `/question-answer/(70th|71st)-bpsc-prelims/set-*`
  2. `pyq_study_action` where `action` = `select_option` / `toggle_solution`
  3. `pyq_study_action` where `action` = `set_completed` (practice sets)
  4. `test_series_click`
  5. `buy_pass_click` → `checkout_started` → `payment_success`
- **Microsoft Clarity:** Filter **Recordings** and **Heatmaps** by custom tags:
  - `feature` (`home`, `books`, `courses`, `tests`, `pyqs`, `elimination_techniques`, `pass`, `tutorials`, `current_affairs_quizzes`, `qna`, `coding_practice`, `dashboard`, `profile`, `other`)
  - `user_type` (`guest`, `logged_in`, `pass`)

## Dashboard & Exploration Blueprint

This repository cannot create GA4/Clarity dashboards without authorized property credentials. Use the following definitions in the GA4 console (or Looker Studio connected to GA4):

1. **Admin → Custom definitions → Custom dimensions** (event-scoped): register `action`, `feature`, `paper`, `surface`, `detail`, `location`, and `item_type`. Wait for collection, then select them in explorations.
2. **GA4 Exploration: SEO Landing → Study → Pass**
   - Dimension: `page_path` / `session source / medium`
   - Metrics: sessions, engagement rate, `pyq_study_action` event count, `test_series_click` event count, `buy_pass_click` event count, `checkout_started` event count, `payment_success` event count.
   - Filters: landing page contains `/bpsc`, `/pyqs/70th-bpsc-prelims-solved`, `/pyqs/71st-bpsc-prelims-solved`, or `/question-answer/`.
3. **GA4 Exploration: BPSC PYQ engagement breakdown**
   - Rows: `action`, `paper`, `surface`, `detail`; filter event name = `pyq_study_action`; metric = event count.
4. **GA4 Funnel exploration (7 steps)**: `/` or `/bpsc` landing → solved paper or practice set view → `pyq_study_action` (any) → `test_series_click` → `buy_pass_click` → `checkout_started` → `payment_success`.
5. **Clarity dashboard**: filter recordings to `/pyqs/*` and `/question-answer/*`; compare `feature = pyqs` vs `feature = qna`, and review rage clicks on self-test controls/answer reveals.

Document the GA4 property ID, measurement ID, and Clarity project ID in the team wiki (not in git). `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_CLARITY_ID` are read at build time by `next.config.js`/the Docker build args and must be configured in Render for production builds.
