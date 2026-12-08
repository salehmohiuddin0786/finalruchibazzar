# RESTAURANT / PARTNER PORTAL AUDIT (`admin`) — PORT 4001

- **Framework:** Next.js `16.1.6`, React `19.2.3`, Recharts, Capacitor 8.
- **Verified Working:**
  - Partner login, restaurant profile & document upload, approval gating (`RESTAURANT_UNDER_REVIEW`), menu/dish CRUD (`ownerId` isolation verified in `dish.controller.js`), order management (`ownerId` isolation verified in `order.controller.js`), offers, and payout requests.
- **Issues Found:**
  1. **PART-01 (HIGH):** Payout request race condition in `payout.controller.js` (`requestPartnerPayout`) allows concurrent withdrawal requests above available balance.
  2. **PART-02 (HIGH):** Partner JWT stored in `localStorage` (18 call sites).
  3. **PART-03 (MEDIUM):** `updateOrderStatus` lacks a state-machine transition check, allowing out-of-order status jumps.
  4. **PART-04 (LOW):** `admin/package.json` contains unused/server-side packages (`multer`, `cors`, `react-router-dom`).
