# COMPLETE SOURCE CODE AUDIT — RUCHI BAZAAR

## 1. Repository & Codebase Inventory

| Portal / Service | Source Files (`.js/.jsx`) | Framework / Runtime | Key Observations |
|---|---|---|---|
| `ruchi` | 73 | Next.js 16.1.6 / React 19.2.3 | 15 raw `<img>` tags, 17 `localhost` fallback refs, unused `cors`, `fa`, `fi`, `react-router-dom` in `package.json`. |
| `admin` | 39 | Next.js 16.1.6 / React 19.2.3 | 7 raw `<img>` tags, 10 `localhost` fallback refs, unused/backend `multer`, `cors`, `react-router-dom` in `package.json`. |
| `delivery` | 17 | Next.js 16.1.6 / React 19.2.3 | 4 `localhost` fallback refs, Capacitor 8 geolocation & Google Sign-In plugins. |
| `mainadmin` | 39 | Next.js 16.1.6 / React 19.2.3 | 1 raw `<img>` tag, 3 `localhost` refs, unused `react-router-dom` in `package.json`, 5 mock admin modules. |
| `ruchi-backend` | 18 controllers, 18 routes, 18 models | Express 5.2.1 / Sequelize 6.37.7 | Well-modularized MVC + `services/` + `sockets/`, includes `tests/run_all_audits.js`. |

## 2. Code Quality & Architecture Findings

### Finding CODE-01 (LOW): Unused & Misplaced Frontend Dependencies
- **Files:** `ruchi/package.json`, `admin/package.json`, `mainadmin/package.json`
- **Evidence:**
  - `ruchi/package.json` includes `cors`, `fa`, `fi`, `react-router-dom` despite using Next.js App Router.
  - `admin/package.json` includes `multer` (`^2.1.1`, a Node/Express multipart middleware), `cors`, and `react-router-dom`.
  - `mainadmin/package.json` includes `react-router-dom`.
- **Impact:** Bloats `node_modules` and `npm install` times; increases dependency attack surface.
- **Recommended Fix:** Remove unused packages via `npm uninstall` after verifying zero imports.

### Finding CODE-02 (LOW): Duplicate Route Mounting in `ruchi-backend/app.js`
- **File:** `ruchi-backend/app.js` (lines 121–122)
- **Evidence:** `app.use("/api/cart", ...)` and `app.use("/api/Cart", ...)` mounted separately instead of relying on Express case-insensitive routing or a single canonical `/api/cart` path.

### Finding CODE-03 (MEDIUM): Unvalidated Order State Transitions
- **File:** `ruchi-backend/controllers/order.controller.js` (`updateOrderStatus`, lines 733–838)
- **Evidence:** `const { status, deliveryPartnerId } = req.body;` updates `order.status` directly without checking whether the transition from `order.status` to `status` is valid (e.g., `cancelled` -> `delivered`).
- **Recommended Fix:** Enforce an explicit `ALLOWED_TRANSITIONS` map per role (`partner`, `admin`).

### Finding CODE-04 (LOW): `role.middleware.js` Missing Null Guard vs `auth.middleware.js`
- **File:** `ruchi-backend/middlewares/role.middleware.js` (lines 1–10)
- **Evidence:** `middlewares/role.middleware.js` checks `req.user.role` without checking `if (!req.user)`, whereas `middlewares/auth.middleware.js` (`exports.authorize`, lines 97–117) safely checks `if (!req.user)`. Two duplicate `authorize` implementations exist across `role.middleware.js` and `auth.middleware.js`.
- **Recommended Fix:** Consolidate to a single `authorize` export in `auth.middleware.js`.
