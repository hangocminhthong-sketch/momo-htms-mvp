# Wiki Index — HTMS Growth Product

- [overview.md](overview.md) — Product vision, target personas, JTBD, selected solution, business model, non-goals
- [log.md](log.md) — Change log & open questions
- [learned.md](learned.md) — Lessons learned & validation rules

## Features (Build Order: Smallest First)
Status tracker: [features/_status.md](features/_status.md)

| ID | Feature | Screens | Priority (MoSCoW) |
|---|---|---|---|
| F1 | [features/f1-link-converter.md](features/f1-link-converter.md) — Paste/Share e-commerce link to auto-track cashback | home-htms, link-check-modal | Must |
| F2 | [features/f2-order-trust-tracker.md](features/f2-order-trust-tracker.md) — Real-time tracking status & rejection-reason transparency | home-htms | Must |
| F3 | [features/f3-bill-offset-savings.md](features/f3-bill-offset-savings.md) — "Quỹ Giảm Hóa Đơn" (Auto-apply cashback to monthly bills/Túi Thần Tài) | bill-offset-wallet, home-htms | Must |
| F4 | [features/f4-restock-nudge.md](features/f4-restock-nudge.md) — Smart restock & bill-cycle reminders | home-htms | Should |
| F5 | [features/f5-brand-sponsored-deals.md](features/f5-brand-sponsored-deals.md) — Brand-funded / O2O deals (commission-independent revenue) | home-htms | Could (v1.1) |

## Screens
- [screens/home-htms.md](screens/home-htms.md)
- [screens/link-check-modal.md](screens/link-check-modal.md)
- [screens/bill-offset-wallet.md](screens/bill-offset-wallet.md)

## Architecture & Product Decisions (ADRs)
- [decisions/001-habit-bill-offset-over-hero-rate.md](decisions/001-habit-bill-offset-over-hero-rate.md)
- [decisions/002-brand-sponsorship-survival.md](decisions/002-brand-sponsorship-survival.md)
- [decisions/003-link-converter-and-transparent-tracking.md](decisions/003-link-converter-and-transparent-tracking.md)
