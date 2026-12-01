# RUCHI BAZAAR – DELIVERY PARTNER PORTAL AUDIT
**Target Portal:** https://delivery.ruchibazaar.in (`delivery/`)  
**Portal Score:** **78 / 100**  
**Audit Scope:** Driver Onboarding, Order Dispatch, Real-Time Location Sharing, Delivery Lifecycle, Earnings  

---

## 1. Executive Evaluation
The Delivery Partner portal is a dedicated Next.js 16 application configured for riders. It includes views for active assigned orders, pickup navigation, customer delivery addresses, delivery history, and daily earnings.

A critical authorization discrepancy was discovered in the backend delivery routes that prevents riders with the standard role `delivery` from completing status updates.

---

## 2. Key Audit Findings

### 2.1 Critical Route Inconsistency (P1)
* **[RBAC-001] Role Authorization Mismatch in Delivery Step Transitions:**
  * **File:** `ruchi-backend/routes/delivery.routes.js:26, 43, 51, 59`
  * **Evidence:** In `delivery.routes.js`, endpoints `/my-orders`, `/pick/:id`, `/start/:id`, and `/complete/:id` specify `authorize('partner')` instead of `authorize('partner', 'delivery')`.
  * **Impact:** Delivery riders registered under `role: 'delivery'` are denied access with `403 Forbidden` when attempting to pick up or complete deliveries.
* **[DB-001] Lack of Normalized User Foreign Key in DeliveryPartner:**
  * **File:** `ruchi-backend/models/deliveryPartner.model.js` & `controllers/delivery.controller.js:342-349`
  * **Evidence:** The `DeliveryPartners` table does not contain a `userId` foreign key. The backend attempts to locate the driver's profile using loose phone and email string matching across two distinct tables.

### 2.2 Functional Capabilities
* **Active Orders (`/Orders`):**
  * Displays assigned pickup location, customer address, and distance estimate.
  * Status step transition: `Assigned` → `Picked Up` → `On The Way` → `Delivered`.
* **Live GPS Location Tracking:**
  * Periodic geolocation push (`/delivery/location`) updates live driver coordinates.

---

## 3. Recommended Actions
1. **P1 Fix:** Update `delivery.routes.js` to allow `authorize('partner', 'delivery')` on all rider endpoints.
2. **P1 Fix:** Add `userId` foreign key to `DeliveryPartner` model with a proper Sequelize 1:1 association.
