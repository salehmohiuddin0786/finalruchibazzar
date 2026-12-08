# APPLICATION SECURITY AUDIT (OWASP TOP 10) — RUCHI BAZAAR

## 1. Authentication & Session Security

### SEC-01 (CRITICAL): Unauthenticated WebSocket Room Joins
- **File:** `ruchi-backend/sockets/order.socket.js` (lines 18–74)
- **Evidence:**
  ```javascript
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || ...;
    if (token) { try { socket.user = jwt.verify(...); } catch (err) {} }
    next(); // Always calls next(), even with no token or invalid token!
  });
  socket.on("joinAdminRoom", () => { socket.join("admin"); });
  socket.on("joinUserRoom", (userId) => { socket.join(`user_${cleanId}`); });
  ```
- **Safe Reproduction:** Connect a Socket.io client without credentials and emit `joinAdminRoom` or `joinUserRoom` with any integer ID.
- **Business Impact:** Any anonymous client can subscribe to `admin` or `user_{id}` rooms and receive live order updates containing customer names, addresses, phones, and order totals.
- **Recommended Fix:** Reject unauthenticated socket connections in `io.use` (`next(new Error("Unauthorized"))`) and verify `socket.user.role === "admin"` before joining `admin`, `socket.user.id === cleanId` before joining `user_${cleanId}`, and ownership before joining `restaurant_${cleanId}`.

### SEC-02 (HIGH): JWT Stored in `localStorage` & Non-HttpOnly Cookies
- **Files:** `ruchi` (20 refs), `admin` (18 refs), `delivery` (3 refs), `mainadmin/src/app/lib/api.js` (line 51: `document.cookie = \`token=${data.token}; path=/; max-age=604800; SameSite=Lax\``)
- **Evidence:** 7-day JWTs (`utils/generateToken.js`, line 8: `expiresIn: "7d"`) stored in `localStorage` and client-readable cookies are accessible to any XSS payload.
- **Recommended Fix:** Issue `HttpOnly; Secure; SameSite=Lax` cookies from backend auth endpoints with short-lived access tokens and refresh token rotation.

### SEC-03 (HIGH): Unauthenticated Cart Endpoints (IDOR)
- **Files:** `ruchi-backend/routes/cart.routes.js` (lines 11–17), `ruchi-backend/controllers/cart.controller.js`
- **Evidence:** `POST /api/cart/add`, `GET /api/cart/:cartId`, `PUT /api/cart/update/:id`, and `DELETE /api/cart/delete/:id` have no `protect` middleware or session verification.
- **Business Impact:** Any unauthenticated actor knowing or enumerating a `cartId` or cart item `id` can read or tamper with another customer's cart.
- **Recommended Fix:** Bind carts to authenticated `req.user.id` or cryptographically signed/UUID guest tokens with ownership verification.

### SEC-04 (MEDIUM): Unauthenticated Account Deletion Request Endpoint
- **File:** `ruchi-backend/routes/user.routes.js` (line 43)
- **Evidence:** `router.post("/delete-request", requestAccountDeletion);` has no authentication middleware.
- **Recommended Fix:** Require `protect` or CAPTCHA/rate-limiting + email confirmation token before logging/processing deletion requests.

## 2. Authorization & Access Control Matrix

| Resource | Customer | Partner | Delivery | Admin | Verified Status |
|---|---|---|---|---|---|
| Create Order (`POST /api/orders`) | Allowed | Blocked (403) | Blocked (403) | Blocked (403) | Verified (`authorize("customer")`) |
| Restaurant Orders (`GET /api/orders/restaurant/:id`) | Blocked (403) | Owner only | Blocked (403) | Allowed | Verified (`restaurant.ownerId === req.user.id`) |
| Dish CRUD (`POST/PUT/DELETE /api/dishes`) | Blocked (403) | Owner only | Blocked (403) | Allowed | Verified (`dish.controller.js` checks `ownerId`) |
| Payout Request (`POST /api/payouts/partner/request`) | Blocked (403) | Owner only | N/A | Allowed | Verified, but lacks DB lock (race condition) |
| SuperAdmin (`GET/PATCH /api/mainadmin/*`) | Blocked (403) | Blocked (403) | Blocked (403) | Allowed | Verified (`router.use(protect, authorize("admin"))`) |

## 3. Infrastructure & File Upload Security
- **File Uploads (`middlewares/upload.middleware.js`):** Limits size to 5 MB and filters extensions/mimetypes to `jpeg|jpg|png|webp`. Missing magic-byte (file signature) inspection to block renamed executables/polyglots.
- **HTTP Headers (`app.js`):** Uses `helmet` with `crossOriginResourcePolicy: "cross-origin"` and `trust proxy: 1`.
