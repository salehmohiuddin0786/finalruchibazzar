# RUCHI BAZAAR — EXECUTIVE AUDIT SUMMARY

**Audit Date:** December 8, 2026  
**Audit Mode:** Strict Read-Only Code, Schema & Architecture Inspection  
**Target Ecosystem:** `G:\Usama\Usama\Ruchibazzar-main\Ruchibazzar-main`  

---

## 1. Verified Project Architecture & Port Mapping

Inspection of `package.json`, `app.js`, and `config/corsOptions.js` verified the following multi-portal architecture:

| Component | Folder | Tech Stack | Configured Port | Domain |
|---|---|---|---|---|
| **Customer Portal** | `ruchi` | Next.js `16.1.6`, React `19.2.3`, Tailwind v4, Capacitor 8 | `4000` (`package.json`) | `https://ruchibazaar.in` |
| **Partner Portal** | `admin` | Next.js `16.1.6`, React `19.2.3`, Recharts, Capacitor 8 | `4001` (`package.json`) | `https://admin.ruchibazaar.in` |
| **Delivery Portal** | `delivery` | Next.js `16.1.6`, React `19.2.3`, Capacitor 8 | `3000` default (`4002` in CORS/PM2) | `https://delivery.ruchibazaar.in` |
| **Super Admin Portal** | `mainadmin` | Next.js `16.1.6`, React `19.2.3`, Chart.js | `3000` default (`3005` in CORS/PM2) | `https://mainadmin.ruchibazaar.in` |
| **Backend REST & Socket API** | `ruchi-backend` | Express `5.2.1`, Sequelize `6.37.7`, MySQL2 `3.18.2`, Socket.io `4.8.3` | `7000` | `https://api.ruchibazaar.in` |
| **Database** | MySQL | `ruchi_bazaar` (17 tables) | `3306` | Self-hosted |

*(Note: The prompt mentioned ports 4000–4003 for Customer and 4004–4006 for Partner; actual `package.json` scripts configure `ruchi` on `4000` and `admin` on `4001`.)*

---

## 2. Key Strengths Observed

1. **Authoritative Server-Side Dish Pricing:** `order.controller.js` (`createOrder`, lines 280–330) queries `Dish` rows scoped to `restaurantId` and computes `originalAmount` from `dbDish.price`.
2. **Delivery OTP Verification:** `deliveryOtp` column and verification in `delivery.controller.js` (`updateOrderStatus`, lines 373–382) + `ruchi/src/app/Orders/page.jsx` + `delivery/src/app/Orders/page.jsx`.
3. **Helmet, CORS & Rate Limiting:** `ruchi-backend/app.js` configures `trust proxy`, `helmet`, origin-validated CORS (`config/corsOptions.js`), and tiered `express-rate-limit` (`apiLimiter`, `authLimiter`, `orderLimiter`).
4. **Signup & Admin Protections:** `auth.controller.js` blocks `role === "admin"` on public `/register` (line 155) and requires `MAINADMIN_SIGNUP_CODE` on `/mainadmin/signup` (line 452).
5. **Composite Order Indexes:** `Orders` table has `idx_orders_user_created`, `idx_orders_restaurant_status`, and `idx_orders_delivery_partner_status`.

---

## 3. Critical & High-Risk Findings Summary

| ID | Severity | Area | Summary |
|---|---|---|---|
| **SEC-01** | **CRITICAL** | WebSockets (`sockets/order.socket.js`) | `io.use` parses JWT optionally and calls `next()` even without auth; room join handlers (`joinAdminRoom`, `joinUserRoom`, `joinRestaurantRoom`, `joinDeliveryRoom`) do not verify `socket.user`. |
| **SEC-02** | **HIGH** | Payout Race Condition (`controllers/payout.controller.js`) | `requestPartnerPayout` (lines 210–260) reads `accruedEarnings` and `activePayouts` outside a DB transaction/lock, allowing concurrent double-withdrawal requests. |
| **SEC-03** | **HIGH** | Unauthenticated Cart API (`routes/cart.routes.js`) | `/api/cart/*` has zero authentication or session ownership verification; any caller knowing/guessing `cartId` can read, modify, or delete cart items. |
| **DB-01** | **HIGH** | Financial Precision (`ruchi_bazaar` MySQL) | **47 columns** across `orders`, `earnings`, `payments`, `payouts`, `dishes`, `orderitems` use `FLOAT` instead of `DECIMAL(12,2)`. |
| **SEC-04** | **HIGH** | XSS Token Exposure (All 4 Frontends) | JWTs are stored in `localStorage` (44 occurrences across portals) and non-`HttpOnly` `document.cookie` (`mainadmin/src/app/lib/api.js`, line 51). |
| **MOD-01** | **MEDIUM** | Static Mock Admin Modules (`routes/mainAdmin.routes.js`) | `/fraud`, `/support`, `/notifications`, `/service-zones`, `/settings` return hardcoded static data via `getStaticModule`. |
| **WF-01** | **MEDIUM** | Missing Order State Machine (`controllers/order.controller.js`) | `updateOrderStatus` does not enforce valid state transitions (e.g., preventing `cancelled` -> `delivered`). |
| **DB-02** | **MEDIUM** | Duplicate Unique Indexes (`users`, `support_conversations`) | Redundant indexes (`users.email` + `users.users_email`, `users.phone` + `users.users_phone`, `support_conversations.sessionId` + `support_conversations_session_id`). |

---

## 4. Overall Readiness & Transparent Score

- **Calculated Overall Score:** **68.8 / 100** (Weighted average across 16 categories; see `FINAL_SCORECARD.md` for full breakdown and items marked partial/untested due to read-only local access without direct SSH to the Ubuntu server).
