# CUSTOMER PORTAL AUDIT (`ruchi`) — PORT 4000

- **Framework:** Next.js `16.1.6`, React `19.2.3`, Tailwind v4, Capacitor 8 Android wrapper.
- **Verified Working:**
  - Registration, login, Google OAuth, restaurant listing, dish browsing, cart management, checkout (Cash on Delivery active; UPI/Cards/Netbanking marked Coming Soon without collecting raw card inputs), order history, and 4-digit Delivery Verification OTP display (`ruchi/src/app/Orders/page.jsx`).
- **Issues Found:**
  1. **CUST-01 (HIGH):** Auth tokens stored in `localStorage` across 20 call sites (`ruchi/src`), exposing sessions to XSS.
  2. **CUST-02 (MEDIUM):** `ruchi/src/app/Groceries/page.jsx` contains static mock grocery items with hardcoded `$` prices and no backend API calls.
  3. **CUST-03 (MEDIUM):** 15 raw `<img>` tags without Next.js `<Image>` optimization; 17 `http://localhost:` fallback strings.
  4. **CUST-04 (LOW):** Unused packages (`cors`, `fa`, `fi`, `react-router-dom`) in `ruchi/package.json`.
