# PAYMENT & FINANCIAL SECURITY AUDIT — RUCHI BAZAAR

## 1. Checkout & Payment Collection
- **Customer Checkout (`ruchi/src/app/checkout/page.jsx`):** Cash on Delivery (`cash`) is the only active payment method; UPI, Credit & Debit Cards, and Internet Banking are disabled with "Coming Soon" badges. No raw card PAN/CVV inputs are rendered or transmitted.
- **Server-Side Pricing (`order.controller.js`, lines 280–330):** Authoritatively fetches `Dish` prices from MySQL scoped to `restaurantId` and rejects unavailable dishes.

## 2. Financial Ledger & Payout Risks
1. **PAY-01 (HIGH) — Concurrent Payout Request Race Condition:** `payout.controller.js` (`requestPartnerPayout`, lines 210–260) calculates `totalAccrued - activePayoutSum` without a Sequelize transaction or `SELECT ... FOR UPDATE` lock. Concurrent requests can double-spend available earnings.
2. **PAY-02 (HIGH) — `FLOAT` Arithmetic Across Financial Tables:** `orders`, `earnings`, `payments`, and `payouts` store monetary amounts as `FLOAT` instead of `DECIMAL(12, 2)`, risking rounding discrepancies during tax/commission reconciliation.
3. **PAY-03 (MEDIUM) — No Online Payment Gateway Signature Verification Yet:** When UPI/Card gateways (Razorpay/Cashfree) are enabled in the future, server-side HMAC webhook signature verification and idempotency keys must be implemented before accepting online payments.
