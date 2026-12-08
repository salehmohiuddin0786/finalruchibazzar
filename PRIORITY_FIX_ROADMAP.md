# PRIORITIZED REMEDIATION ROADMAP (AWAITING APPROVAL)

> **Status:** Read-only audit complete. No code or database changes will be made until you explicitly approve a phase.

## Phase 1 — Critical Security & Financial Locks (Est. 1–2 Days)
1. **Enforce Socket.io JWT Auth & Room Ownership (`SEC-01`):** Reject unauthenticated handshakes in `order.socket.js` and verify `socket.user.role` / `socket.user.id` before allowing `joinAdminRoom`, `joinUserRoom`, `joinRestaurantRoom`, or `joinDeliveryRoom`. *(Regression risk: Low — verify all 4 frontend socket clients send `auth: { token }`.)*
2. **Wrap `requestPartnerPayout` in a Sequelize Transaction + Row Lock (`SEC-02`):** Prevent double withdrawals under concurrent requests. *(Regression risk: Low.)*
3. **Protect Cart & Delete-Request Routes (`SEC-03`, `SEC-05`):** Require signed guest cart tokens or `protect` middleware.

## Phase 2 — Database Precision & Index Cleanup (Est. 1 Day)
1. **Migrate 47 `FLOAT` Columns to `DECIMAL(12, 2)` / `DECIMAL(10, 7)` (`DB-01`):** Execute with a pre-migration MySQL dump backup. *(Regression risk: Medium — verify `Number(...)` parsing in controllers.)*
2. **Drop Duplicate Indexes on `users` and `support_conversations` (`DB-02`).**

## Phase 3 — Business Logic & SuperAdmin Completion (Est. 2–3 Days)
1. **Add Order State Machine Validation (`WF-01`):** Enforce valid status transitions in `order.controller.js`.
2. **Replace 5 Mock `mainadmin` Modules (`MOD-01`):** Implement real DB-backed endpoints for Fraud, Support, Notifications, Service Zones, and Settings.
3. **Connect or Remove Static `Groceries` Page (`CUST-02`).**

## Phase 4 — Performance, Dependency Hygiene & Hardening (Est. 1–2 Days)
1. **Paginate `getRestaurantOrders` (`API-03`)** and add API gzip/brotli compression.
2. **Clean Unused Frontend Packages (`CODE-01`)** and convert raw `<img>` tags to `<Image>` / `loading="lazy"`.
3. **Migrate JWT Storage from `localStorage` to `HttpOnly` Cookies (`SEC-04`)** across all 4 portals.
