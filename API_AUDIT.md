# API ARCHITECTURE & CONTRACT AUDIT — RUCHI BAZAAR

## 1. Route Inventory (`ruchi-backend/app.js`)
- `/api/auth` — Registration, login, Google OAuth, partner login, mainadmin signup/login (`authLimiter` applied).
- `/api/users` — Profile, addresses, location, account deletion.
- `/api/admin` & `/api/mainadmin` — Dashboard stats, approvals, orders, payments, payouts, GST, reviews, audit logs, and 5 static mock modules.
- `/api/restaurants` & `/api/dishes` — Public discovery (`optionalProtect` hides unapproved restaurants/dishes) and partner CRUD.
- `/api/orders` & `/api/delivery` & `/api/delivery-partner` — Order placement (`orderLimiter`), status updates, rider assignment, OTP completion, live GPS updates.
- `/api/earnings`, `/api/payouts`, `/api/offers`, `/api/banners`, `/api/reviews`, `/api/cart`, `/api/support-chat`, `/api/recaptcha`.

## 2. API Findings

### API-01 (MEDIUM): 5 SuperAdmin Endpoints Return Static Mock Data
- **File:** `ruchi-backend/routes/mainAdmin.routes.js` (lines 34–53)
- **Evidence:** `/fraud`, `/support`, `/notifications`, `/service-zones`, `/settings` all delegate to `mainAdminController.getStaticModule`.
- **Impact:** SuperAdmin UI displays static data instead of live database state.

### API-02 (MEDIUM): Inconsistent Response Envelopes
- **Evidence:** Some controllers return `{ success: true, data: ... }` (`dish.controller.js`), others return `{ success: true, order: ... }` (`order.controller.js`), and `admin.controller.js` returns `{ users, restaurants, orders }` without `success`.

### API-03 (LOW): Unbounded `GET /api/orders/restaurant/:restaurantId`
- **File:** `ruchi-backend/controllers/order.controller.js` (lines 653–666)
- **Evidence:** `Order.findAll({ where: { restaurantId }, include: [...] })` has no `limit` or `offset` pagination, which will degrade response latency as restaurant order history grows.
