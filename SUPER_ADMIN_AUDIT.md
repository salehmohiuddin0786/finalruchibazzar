# SUPER ADMIN PORTAL AUDIT (`mainadmin`) — PORT 3005

- **Framework:** Next.js `16.1.6`, React `19.2.3`, Chart.js (`react-chartjs-2`).
- **Verified Working:**
  - Admin signup protected by `MAINADMIN_SIGNUP_CODE` (`auth.controller.js`), all `/api/mainadmin/*` routes protected by `protect, authorize("admin")`, restaurant & delivery KYC approvals, order/payment/payout/GST/audit-log views.
- **Issues Found:**
  1. **ADM-01 (MEDIUM):** 5 modules (`/fraud`, `/support`, `/notifications`, `/service-zones`, `/settings`) return hardcoded static data via `getStaticModule`.
  2. **ADM-02 (HIGH):** `mainadmin/src/app/lib/api.js` (line 51) writes JWT to `localStorage` and non-`HttpOnly` `document.cookie`.
  3. **ADM-03 (LOW):** `mainadmin/package.json` has unused `react-router-dom`; `mainadmin/next.config.mjs` lacks image optimization & security headers.
