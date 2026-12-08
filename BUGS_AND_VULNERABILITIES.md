# CONSOLIDATED BUGS & VULNERABILITIES REGISTER

| Finding ID | Severity | Category | File Path & Symbol | Summary |
|---|---|---|---|---|
| **SEC-01** | CRITICAL | Auth / WebSockets | `ruchi-backend/sockets/order.socket.js` (`initSocket`) | Unauthenticated Socket.io connections and unverified room joins (`joinAdminRoom`, `joinUserRoom`, etc.). |
| **SEC-02** | HIGH | Financial / Race | `ruchi-backend/controllers/payout.controller.js` (`requestPartnerPayout`) | Missing DB transaction/lock allows concurrent double payout requests. |
| **SEC-03** | HIGH | Authorization | `ruchi-backend/routes/cart.routes.js` | Cart endpoints (`/api/cart/*`) have no authentication or session ownership checks. |
| **SEC-04** | HIGH | Session Security | `ruchi`, `admin`, `delivery`, `mainadmin` (`api.js` / `localStorage`) | 44 `localStorage` token reads/writes + non-`HttpOnly` cookie in `mainadmin`. |
| **DB-01** | HIGH | Data Integrity | MySQL `ruchi_bazaar` (47 columns) | Financial amounts stored as `FLOAT` instead of `DECIMAL(12, 2)`. |
| **MOD-01** | MEDIUM | Functionality | `ruchi-backend/routes/mainAdmin.routes.js` (`getStaticModule`) | 5 SuperAdmin modules return hardcoded static mock data. |
| **WF-01** | MEDIUM | Business Logic | `ruchi-backend/controllers/order.controller.js` (`updateOrderStatus`) | Missing state-machine transition validation. |
| **CUST-02** | MEDIUM | Functionality | `ruchi/src/app/Groceries/page.jsx` | Hardcoded mock grocery data with `$` prices and zero API calls. |
| **API-03** | MEDIUM | Performance | `ruchi-backend/controllers/order.controller.js` (`getRestaurantOrders`) | Unpaginated order history query with 4 nested joins. |
| **SEC-05** | MEDIUM | Abuse / Auth | `ruchi-backend/routes/user.routes.js` (`delete-request`) | Unauthenticated `/delete-request` endpoint. |
| **DB-02** | MEDIUM | DB Performance | `users`, `support_conversations` tables | Duplicate unique indexes on `email`, `phone`, and `sessionId`. |
| **CODE-01** | LOW | Dependencies | `ruchi/package.json`, `admin/package.json`, `mainadmin/package.json` | Unused/misplaced packages (`multer`, `cors`, `react-router-dom`, `fa`, `fi`). |
| **PERF-01** | LOW | Frontend Assets | `ruchi`, `admin`, `mainadmin` | 23 raw `<img>` tags without lazy loading or Next `<Image>`. |
