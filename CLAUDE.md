# CLAUDE.md — Rules for HTMS (Hoàn Tiền Mua Sắm) Product Build

You are building the MVP and product specification for **MoMo Smart Saver (HTMS Growth Initiative)** — helping MoMo's Hoàn Tiền Mua Sắm grow Monthly Ordering Users (MOU) sustainably without relying on higher cashback rates.

## Architecture (Apero Wiki + Loop & Harness)
- `raw/` — source material from the MoMo × Fulbright Final Project Brief. **Never edit.**
- `wiki/` — the single source of truth. Read `wiki/index.md` first, then the specific feature/screen page.
  - `features/` one page per feature, each ending with a `## Done when` checklist.
  - `screens/` one page per screen (layout, states, actions).
  - `decisions/` ADRs explaining why we chose X over Y.
  - `log.md` — 1-line-per-change history + Open questions.
  - `learned.md` — every red test / failed validation and the rule that prevents it.
- `TRACKING_PLAN.md` — North Star Metric, <=5 scorecard metrics, funnel, and exact event schema.
- `PRIVACY.md` — compliance with Vietnam tax/KYC/promotion regulations and user data privacy.
- *(Product build phase — deferred)* `app/`, `worker/`, `tools/verify.sh` will be implemented in the next phase.

## Non-Negotiable Guardrails
1. **Spec first:** Update `wiki/` before writing any code.
2. **No cashback-rate growth lever:** Never propose increasing base cashback % as the primary growth driver.
3. **Platform realism:** Never assume Shopee or TikTok Shop will raise affiliate commission rates.
4. **Regulatory compliance:** Flag any feature touching personal income tax (10% withholding on affiliate payouts >= 2M VND), KYC, or promotional caps.
5. **Privacy in analytics:** Never log order contents, product URLs, or personal financial details in analytics—only enums, buckets, and IDs.
6. **Evidence over intuition:** Every user-behavior claim must cite interview/survey data, MVP test metrics, or the calibrated brief data.
7. **Never self-declare done:** A feature moves from `pending` -> `claimed` -> `passing` in `wiki/features/_status.md` only after `tools/verify.sh` exits 0.
8. **3-round stop rule:** If the same check fails 3 times, stop and log the blocker under `Open questions` in `wiki/log.md`.
