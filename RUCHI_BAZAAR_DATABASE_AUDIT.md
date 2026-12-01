# RUCHI BAZAAR – DATABASE & DATA INTEGRITY AUDIT (READ-ONLY)
**Database Score:** **83 / 100**  
**Engine:** MySQL2 with Sequelize ORM 6.37.5  
**Audit Scope:** Schema Architecture, Referential Integrity, Cascade Rules, Index Coverage, Concurrency Handling  

---

## 1. Entity-Relationship Overview
The Ruchi Bazaar relational database schema consists of 18 tables:
* `Users`, `Restaurants`, `Dishes`, `Orders`, `OrderItems`, `DeliveryPartners`
* `Payments`, `Earnings`, `Payouts`, `Offers`, `Reviews`, `Banners`
* `AuditLogs`, `Carts`, `UserAddresses`, `SupportConversations`, `SupportMessages`

---

## 2. Schema Integrity Evaluation

### 2.1 Referential Integrity Deficiencies
* **[DB-001] Missing Foreign Key in DeliveryPartners:**
  * `DeliveryPartners` operates as an independent table without a relational foreign key pointing to `Users.id`.
  * The backend resolves rider profiles by matching phone/email strings, violating 3rd normal form (3NF) relational standards.
* **Orphan Order Prevention:**
  * `OrderItems` correctly declares foreign key constraints on `orderId` and `dishId`.
  * `Payments` correctly holds foreign key constraints on `orderId` and `userId`.

### 2.2 Transaction & Concurrency Management
* **Order Creation:** Uses `sequelize.transaction()` with comprehensive rollback blocks in error catches.
* **Financial Calculations:** Centralized financial calculation engine ensures food subtotal, taxes, delivery fees, and platform commissions sum identically across `Orders`, `Payments`, and `Earnings`.

---

## 3. Recommended Schema Upgrades
1. Add `userId` foreign key constraint to `DeliveryPartners` table.
2. Add composite indexes on `Orders(restaurantId, status)` and `Orders(userId, createdAt)`.
3. Transition from runtime `sequelize.sync()` to version-controlled Sequelize migrations.
