# RUCHI BAZAAR – SUPER ADMIN PORTAL AUDIT REPORT
**Target Portal:** https://admin.ruchibazaar.in (`mainadmin/`)  
**Portal Score:** **74 / 100**  
**Audit Scope:** Superadmin Authentication, Platform Analytics, Partner Approval, Vendor Management, Fraud & Support Modules  

---

## 1. Executive Evaluation
The Super Admin Portal (`mainadmin/`) is built with Next.js 16 and features 30 management views covering platform analytics, restaurant onboarding, customer auditing, order supervision, reviews, payouts, and policies.

While the primary operational workflows (restaurant approval, customer list, order monitoring, payout reviews) integrate cleanly with the Sequelize database, several auxiliary management views currently serve hardcoded in-memory mock data rather than persistent database entities.

---

## 2. Key Audit Findings

### 2.1 High Severity Findings (P1)
* **[ADM-001] In-Memory Mock Data in Super Admin Modules:**
  * **File:** `ruchi-backend/controllers/mainAdmin.controller.js:790-814`
  * **Evidence:** In `getStaticModule`, endpoints `/api/mainadmin/fraud`, `/support`, `/notifications`, `/service-zones`, and `/settings` return hardcoded static arrays.
  * **Impact:** Any changes made by superadmin in these modules (e.g., adding delivery service zones, configuring platform commissions, or managing fraud alerts) are discarded and revert upon page reload.
* **[AUTH-001] Superadmin Registration Endpoint Relies on Environment Secret:**
  * **File:** `ruchi-backend/controllers/auth.controller.js:145-180`
  * **Evidence:** The `signupMainAdmin` controller verifies a plaintext `MAINADMIN_SIGNUP_CODE`.
  * **Impact:** If this environment variable is omitted in staging or leaked, unauthorized accounts can be registered with full `admin` role privileges.

### 2.2 Operational Views Audit
* **SuperDashboard (`/SuperDashboard`):**
  * Live KPI cards: Total Revenue, Active Restaurants, Registered Customers, Active Deliveries.
  * Synchronized with live database counts via `/api/mainadmin/dashboard`.
* **Partner & Restaurant Approvals (`/PendingApprovals`, `/ManagePartners`):**
  * Approves or rejects new restaurant KYC submissions (`isApproved: true/false`).
  * Modifies restaurant commission rates dynamically.
* **All Orders (`/AllOrders`):**
  * Global visibility across all partner orders with status badges and filtering.
* **Payouts & Financial Settlements (`/Payouts`, `/Earnings`):**
  * Tracks restaurant net earnings, platform commissions, and delivery partner payouts.

---

## 3. Recommended Actions
1. **P1 Fix:** Replace `getStaticModule` with relational database models for `ServiceZones`, `PlatformSettings`, and `FraudAlerts`.
2. **P1 Fix:** Disable public `signupMainAdmin` HTTP route; restrict superadmin creation to server-side CLI (`createSuperAdmin.js`).
