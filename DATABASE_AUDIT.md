# MYSQL DATABASE AUDIT (`ruchi_bazaar`) — RUCHI BAZAAR

## 1. Schema Summary (Verified Read-Only Against MySQL `ruchi_bazaar`)
- **Total Tables (17):** `auditlogs`, `banners`, `carts`, `deliverypartners`, `dishes`, `earnings`, `offers`, `orderitems`, `orders`, `payments`, `payouts`, `restaurants`, `reviews`, `support_conversations`, `support_messages`, `useraddresses`, `users`.
- **Total Foreign Keys (17):** Properly enforced across orders, orderitems, payments, payouts, earnings, restaurants, dishes, reviews, carts, useraddresses, support_conversations, support_messages.
- **Total Indexes (48):** Includes composite indexes `orders.idx_orders_user_created`, `orders.idx_orders_restaurant_status`, and `orders.idx_orders_delivery_partner_status`.

## 2. Database Findings

### DB-01 (HIGH): 47 `FLOAT` Columns Used for Currency & Coordinates
- **Evidence:** Direct `INFORMATION_SCHEMA.COLUMNS` query confirmed 47 `float` columns, including:
  - `orders`: `originalAmount`, `subtotal`, `taxAmount`, `deliveryFee`, `platformFee`, `totalAmount`, `discount`, `restaurantFundedDiscount`, `platformFundedDiscount`, `platformCommission`, `restaurantEarning`, `deliveryEarning`.
  - `earnings`: `grossFoodSales`, `discountAmount`, `taxAmount`, `commissionRate`, `platformCommission`, `restaurantEarning`, `deliveryEarning`.
  - `payments`: `amount`, `foodSubtotal`, `taxAmount`, `deliveryFee`, `gatewayFee`, `netAmount`.
  - `payouts`: `amount`, `approvedAmount`.
  - `dishes.price`, `orderitems.price`.
- **Business Impact:** IEEE 754 `FLOAT` precision drift causes rounding mismatches in GST, commission, and payout reconciliation.
- **Recommended Fix:** Migrate monetary columns to `DECIMAL(12, 2)` and coordinates to `DECIMAL(10, 7)`.

### DB-02 (MEDIUM): Duplicate Unique Indexes on `users` and `support_conversations`
- **Evidence:** `INFORMATION_SCHEMA.STATISTICS` shows:
  - `users.email` AND `users.users_email` (both unique on `[email]`)
  - `users.phone` AND `users.users_phone` (both unique on `[phone]`)
  - `support_conversations.sessionId` AND `support_conversations.support_conversations_session_id` (both unique on `[sessionId]`)
- **Recommended Fix:** Drop redundant duplicate indexes in a scheduled migration.

### DB-03 (LOW): Missing `deliveryPartnerId` User Synchronization Trigger
- **Evidence:** `orders.deliveryPartnerId` references `deliverypartners.id` (`orders_ibfk_3`), while assignment logic uses `User` accounts. Although 35 partner rows were synced, new delivery partner signups must always create/link a matching `DeliveryPartner` row.
