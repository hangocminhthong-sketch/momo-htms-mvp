# Compliance, Guardrails & Privacy (`PRIVACY.md`)

## 1. Regulatory & Legal Boundaries (Vietnam)
- **Personal Income Tax (Thuế TNCN đối với hoa hồng cá nhân):**
  - Under Vietnam tax regulations, individual affiliate/commission payouts ≥ 2,000,000 VND per payout are subject to 10% PIT withholding.
  - **Design decision:** Because our solution is **personal shopping cashback** (rebate/discount on one's own purchase, NOT multi-level/KOC affiliate referral income) and avoids social referral payouts in MVP, it stays cleanly within consumer cashback rules. Any future KOC/referral expansion must enforce eKYC + automatic 10% tax withholding.
- **KYC & Wallet Limits:**
  - All cashback settles into the user's **verified MoMo Wallet** (already eKYC-compliant per SBV regulations), eliminating anonymous payout fraud.
- **Promotional Regulations (Nghị định 81/2018/NĐ-CP):**
  - Discounts/cashback funded by MoMo or brands must respect promotional value caps (50% standard cap unless registered) and disclose exact terms/exclusions upfront before checkout (F1).

## 2. Data Privacy & Analytics
- Never store or log raw e-commerce product URLs, SKU names, or personal transaction amounts in third-party analytics.
- Tracking URLs (`click_id`) are generated statelessly or stored encrypted within MoMo's own infrastructure.
