# RUCHI BAZAAR – BACKEND API & SERVER AUDIT REPORT
**Target API:** https://api.ruchibazaar.in (`ruchi-backend/`)  
**API Score:** **80 / 100**  
**Audit Scope:** Express 5 Server Architecture, REST Routes, Middlewares, Rate Limiting, JWT Security, Socket.IO  

---

## 1. Architecture Overview
* **Runtime Engine:** Express 5.0.0 on Node.js
* **ORM:** Sequelize 6.37.5 connecting to MySQL2
* **Real-Time Layer:** Socket.IO 4.8.1 with room-based broadcast
* **Middlewares:** Helmet, CORS, express-rate-limit, custom JWT authentication & role authorization

---

## 2. Route Inventory & Authorization Matrix

| Route Prefix | Controller / Service | Primary Role | Rate Limiting | Security Concerns |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth` | `auth.controller.js` | Public / All | 20 req/15 min | Unrevokable 7d JWT; superadmin signup code fallback. |
| `/api/orders` | `order.controller.js` | `customer`, `admin`, `partner` | 30 req/15 min | **P0:** Client-side item price tampering. |
| `/api/dishes` | `dish.controller.js` | Public (Read), `partner` (Write) | Global (100 req/15 min) | Secure; validates restaurant ownership on edit. |
| `/api/restaurants` | `restaurant.controller.js`| Public (Read), `partner`/`admin` | Global | Validates approval status before public listing. |
| `/api/delivery` | `delivery.controller.js` | `partner`, `delivery` | Global | **P1:** Missing `delivery` role on `/pick` and `/complete`. |
| `/api/mainadmin` | `mainAdmin.controller.js`| `admin` only | Global | **P1:** `getStaticModule` returns in-memory mock data. |
| `/api/cart` | `cart.controller.js` | Public / Customer | Global | Keyed by client `cartId` without auto user association. |

---

## 3. Socket.IO Real-Time Architecture
* Namespaces and Rooms:
  * `order_<id>`: Broadcasts status updates to customer tracking view.
  * `restaurant_<id>`: Notifies merchant kitchen staff of incoming orders.
  * `delivery_partner_<id>`: Dispatches orders to riders.
* Socket connection verifies JWT token; gracefully falls back to polling if WebSocket upgrade is blocked.

---

## 4. Recommended Actions
1. Re-validate item pricing on server in `order.controller.js`.
2. Fix role authorization middleware in `delivery.routes.js`.
3. Introduce token revocation / refresh token rotation.
