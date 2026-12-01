# RUCHI BAZAAR – CUSTOMER PORTAL AUDIT REPORT
**Target Portal:** https://ruchibazaar.in (`ruchi/`)  
**Portal Score:** **86 / 100**  
**Audit Scope:** Full UX/UI, Product Discovery, Cart, Checkout, Geolocation, Order Tracking, Responsiveness, SEO  

---

## 1. Executive Evaluation
The customer-facing portal of Ruchi Bazaar is a responsive Next.js 16 application featuring 35 distinct static and dynamic routes. It provides a comprehensive food and grocery ordering experience including categorized dish listings, restaurant profile pages, shopping cart management, geolocation-assisted address selection, and interactive support.

While the visual presentation and frontend component architecture are modern and performant, a critical security vulnerability exists in the order placement workflow where dish prices are passed directly from client-side state without server-side validation.

---

## 2. Key Audit Findings

### 2.1 Critical Findings (P0)
* **[SEC-001] Client-Side Price Parameter Tampering:**
  * **File:** `ruchi/src/app/checkout/page.jsx:993-997` & `ruchi-backend/controllers/order.controller.js:279-281`
  * **Evidence:** In `handlePlaceOrder`, the client maps cart items into `{ dishId, quantity, price: getItemPrice(item) }`. The backend computes `originalAmount = sum(item.price * item.quantity)` directly from this payload without re-fetching authoritative prices from the `Dishes` table.
  * **Risk:** Extreme financial exploitability. A customer can intercept the order request via browser DevTools or proxy tools and alter `price: 1` or `price: 0.01` to order expensive dishes for pennies.

### 2.2 Functional & UX Evaluations
* **Homepage & Navigation:**
  * Clean category navigation (Biryani, Pizzas, Groceries, Daily Essentials).
  * Smooth search autocomplete connecting to `/Restaurants?search=...`.
  * OpenStreetMap reverse geocoding seamlessly populates the customer's locality into the header address pill.
* **Shopping Cart (`/Cart`):**
  * LocalStorage-backed cart identifier (`cartId`).
  * Real-time coupon discount calculator with minimum order amount validations.
  * Delivery time estimation algorithm (+45 minutes window).
* **Checkout Workflow (`/checkout`):**
  * 4-step wizard: Cart Review → Delivery Details → Payment → Confirmation.
  * Interactive map location picker with Nominatim place search.
  * Contact phone number auto-synchronization with customer profile.
  * **Payment Methods:** Currently restricted to Cash on Delivery (COD); online UPI and card payment options are present in UI but marked "Coming Soon".
* **Order History & Live Tracking (`/Orders`):**
  * Active order status timeline tracking transitions: `pending` → `confirmed` → `preparing` → `ready` → `picked_up` → `delivered`.
  * Real-time updates delivered via Socket.IO events (`orderStatusUpdated`).
* **SEO & Metadata:**
  * Valid OpenGraph, Twitter card metadata, robots.txt, and sitemap.xml.
  * Organization and WebSite JSON-LD structured data configured in root layout.

---

## 3. Recommended Actions
1. **P0 Fix:** Remove `price` field from client checkout payload. Query dish prices on server by `dishId`.
2. **P2 Fix:** Implement server-side payment gateway integration (Razorpay/Cashfree) for digital prepaid payments.
3. **P3 Polish:** Add restaurant-specific FoodEstablishment JSON-LD schema to `/Restaurants/[id]`.
