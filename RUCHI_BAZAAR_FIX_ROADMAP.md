# RUCHI BAZAAR – PRIORITIZED REMEDIATION ROADMAP (PHASE 2)
**Status:** Audit Completed – Awaiting Client Authorization Before Fix Implementation  

---

## Milestone 1: P0 Critical Security Remediation (Immediate - Day 1)
* **Task 1.1:** Fix Client-Side Price Tampering (`SEC-001`) in `ruchi-backend/controllers/order.controller.js`.
  * Re-fetch prices from `Dishes` table on server.
  * Verify restaurant ownership and availability.
  * **Effort:** 4 hours | **Risk:** Zero regression risk.

---

## Milestone 2: P1 High Priority Fixes (Days 2 - 3)
* **Task 2.1:** Fix Delivery Step Role Authorization (`RBAC-001`) in `ruchi-backend/routes/delivery.routes.js`.
  * Update endpoints `/pick/:id`, `/start/:id`, `/complete/:id` to authorize role `delivery`.
  * **Effort:** 1 hour.
* **Task 2.2:** Replace Admin Mock Data (`ADM-001`) in `ruchi-backend/controllers/mainAdmin.controller.js`.
  * Implement persistent models for ServiceZones, FraudCases, PlatformSettings.
  * **Effort:** 8 hours.
* **Task 2.3:** Add `userId` Foreign Key to `DeliveryPartner` Model (`DB-001`).
  * Normalize relationship between Users and DeliveryPartners.
  * **Effort:** 3 hours.
* **Task 2.4:** Secure Superadmin Signup Endpoint (`AUTH-001`).
  * Remove or disable public `signupMainAdmin` endpoint in production.
  * **Effort:** 2 hours.

---

## Milestone 3: P2 Medium Priority Enhancements (Days 4 - 5)
* **Task 3.1:** Implement Short-Lived Access Tokens + HttpOnly Refresh Tokens (`AUTH-002`, `SEC-002`).
* **Task 3.2:** Remove `sequelize.sync()` from `server.js` and transition to migrations (`DB-002`).
* **Task 3.3:** Add Composite Database Indexes on `Orders` Table (`PERF-001`).
* **Task 3.4:** Integrate Production Payment Gateway (Razorpay/Cashfree) with Webhooks (`API-001`).

---

## Milestone 4: P3 Polish & Verification (Day 6)
* **Task 4.1:** Add Restaurant JSON-LD Schema on Customer Portal (`SEO-001`).
* **Task 4.2:** Optimize Food Image Fallbacks and Blur Placeholders (`UI-002`).
* **Task 4.3:** Comprehensive Regression Testing across All Portals.
