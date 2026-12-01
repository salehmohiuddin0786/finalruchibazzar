# RUCHI BAZAAR – RESTAURANT / MERCHANT PARTNER PORTAL AUDIT
**Target Portal:** Ruchi Bazaar Merchant Partner Dashboard (`admin/`)  
**Portal Score:** **82 / 100**  
**Audit Scope:** Partner Authentication, Menu Management, Live Orders, Audio Alarms, Earnings & Settlements  

---

## 1. Executive Evaluation
The Restaurant / Merchant Partner portal (`admin/`) is a dedicated Next.js 16 portal running on port 4001, designed for restaurant owners and kitchen staff. It features real-time Socket.IO order listeners, automated desktop audio alarms, dish creation, pricing adjustments, and weekly earnings tracking.

---

## 2. Key Audit Findings

### 2.1 Key Operational Features
* **Real-Time Order Notifications & Alarms:**
  * Component `PartnerOrderNotifications.jsx` is mounted globally in `layout.js`.
  * Listens on `api.ruchibazaar.in` socket channels for `newOrder` events matching the logged-in restaurant ID.
  * Plays looping chime sound (`playOrderNotificationSound`) and requests browser Notification permission.
* **Order Management (`/Orders`):**
  * Kitchen staff can transition orders: `Accept` → `Preparing` → `Ready for Pickup`.
  * Synchronizes status updates with customer tracking and delivery assignment services.
* **Menu & Dish Management (`/Menu`):**
  * CRUD functionality for dishes: Name, description, price, category, vegetarian flag, and availability toggle (`isAvailable`).
  * Image upload integration via backend multipart form-data.
* **Earnings & Analytics (`/Earnings`):**
  * Breakdown of net food revenue after platform commission deduction.

### 2.2 Identified Weaknesses
* **Missing Stock/Inventory Quantities:** Dishes only have a binary `isAvailable` toggle without numerical inventory tracking.
* **Lack of SLA Timers:** Order preparation does not enforce strict countdown timers for kitchen SLAs.

---

## 3. Recommended Actions
1. Add numerical daily stock quantities to dish items to prevent kitchen overselling.
2. Introduce preparation countdown SLA timers on the kitchen display.
