# PERFORMANCE & CORE WEB VITALS AUDIT — RUCHI BAZAAR

## 1. Backend & Database Performance
- **Good:** `Orders` table has 3 composite indexes (`idx_orders_user_created`, `idx_orders_restaurant_status`, `idx_orders_delivery_partner_status`).
- **Bottlenecks:**
  - `GET /api/orders/restaurant/:restaurantId` (`order.controller.js`, line 653) loads all historical orders with 4 nested joins without pagination (`limit`/`offset`).
  - Redundant duplicate unique indexes on `users` and `support_conversations` slow down writes.
  - Express `ruchi-backend` does not enable HTTP compression (`gzip`/`brotli`) for JSON API responses.

## 2. Frontend Performance (`ruchi`, `admin`, `delivery`, `mainadmin`)
- `ruchi/next.config.mjs` enables `images.formats: ["image/avif", "image/webp"]`, but `admin`, `delivery`, and `mainadmin` do not configure image optimization.
- 23 raw `<img>` tags exist across portals (`ruchi`: 15, `admin`: 7, `mainadmin`: 1) without `loading="lazy"` or Next `<Image>`.
- Note: Lighthouse mobile/desktop scores were **not executed** against live production domains in this read-only local audit.
