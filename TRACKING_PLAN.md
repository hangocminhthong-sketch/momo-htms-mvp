# Tracking Plan — MoMo Smart Saver (HTMS Growth Initiative)

**Privacy Rule:** Never log product URLs, exact item names, phone numbers, or user financial balances. Log only enums, buckets, and IDs.

## 1. North Star Metric & Scorecard (Max 5 Metrics)

- **North Star Metric:** **Monthly Repeat Ordering Users (Repeat MOU)** — users completing ≥2 tracked orders across ≥2 distinct months (measures true habit shift beyond one-off campaign deal-hunting).

| # | Question | Metric | Built From | MVP Validation Target |
|---|---|---|---|---|
| 1 | Do users convert without hero cashback? (Activation) | Link-to-Checkout Conversion Rate | `checkout_redirected ÷ link_converted` | ≥ 55% |
| 2 | Does Bill-Offset motivate repeat intent? (Habit) | Bill-Goal Adoption & Repeat Intent | `bill_goal_set ÷ htms_home_viewed`; D30 repeat intent survey/click | ≥ 40% set a bill goal |
| 3 | Do users trust tracking? (Trust) | Tracking Confidence Score | Post-checkout trust rating (1–5) & `order_dispute_submitted` rate | ≥ 4.0 / 5.0; dispute < 5% |
| 4 | Can HTMS survive commission cuts? (Diversification) | Sponsored-Deal CTR | `sponsored_deal_clicked ÷ sponsored_deal_viewed` | ≥ 8% CTR |
| 5 | Does it drive MoMo ecosystem value? (Cross-sell) | Bill-Offset Redemption Rate | `bill_offset_applied ÷ bill_goal_set` | ≥ 50% of eligible users |

## 2. Funnel
`htms_home_viewed` -> (`bill_goal_set`) -> `link_pasted` -> `link_converted` -> `checkout_redirected` -> `order_tracked` -> `cashback_credited` -> `bill_offset_applied`

## 3. Event Catalog

| Event | When it fires | Parameters (Enums / Buckets only) | Why it matters |
|---|---|---|---|
| `htms_home_viewed` | User opens HTMS Home | `user_segment` (`aware_non_buyer`, `lapsed`, `active`) | Funnel top & segment split |
| `bill_goal_set` | User saves/updates Bill-Offset goal | `bill_type` (`electricity`, `water`, `telco_4g`, `internet`), `target_bucket` (`<50k`, `50k-100k`, `100k+`) | Validates whether bill-offset framing resonates |
| `link_pasted` | User pastes/shares a URL | `platform` (`shopee`, `tiktok_shop`, `unsupported`) | Measures zero-habit-change entry demand |
| `link_converted` | Eligible cashback preview shown | `platform`, `cashback_bucket` (`<5k`, `5k-20k`, `20k+`), `bill_pct_bucket` | Tests clarity of value before checkout |
| `checkout_redirected` | User taps "Mua ngay để nhận hoàn tiền" | `platform`, `has_bill_goal` (`true`, `false`) | Core activation action |
| `order_tracked` | Order status advances in timeline | `platform`, `status` (`click_recorded`, `pending`, `confirmed`, `rejected`), `reject_reason` | Monitors attribution reliability |
| `order_dispute_submitted` | User reports missing/rejected order | `platform`, `reason` | Quantifies trust gaps |
| `restock_nudge_tapped` | User taps 30-day restock/bill nudge | `nudge_type` (`bill_gap`, `restock_30d`) | Measures non-campaign repeat triggers |
| `bill_offset_applied` | User applies fund to pay MoMo bill | `bill_type`, `offset_pct_bucket` | Proves ecosystem cross-sell value |
| `sponsored_deal_viewed` | Brand-sponsored card enters viewport | `brand_category` | Denominator for non-affiliate revenue |
| `sponsored_deal_clicked` | User clicks brand-sponsored offer | `brand_category` | Validates demand for commission-independent deals |
