# RUCHI BAZAAR – CROSS-PORTAL WORKFLOW & ORDER LIFECYCLE AUDIT
**Scope:** End-to-End Workflow Synchronization across Customer, Partner, Delivery, and Admin Portals  
**Score:** **81 / 100**  

---

## 1. End-to-End Order Lifecycle Flow

```
[Customer Portal]             [Partner Portal]              [Delivery Portal]             [Super Admin]
      |                              |                             |                            |
1. Places Order (COD)                |                             |                            |
      |----------------------------->|                             |                            |
      |   (Socket: newOrder)         |                             |                            |
      |                              2. Accepts & Prepares         |                            |
      |                              |                             |                            |
      |                              3. Marks "Ready for Pickup"   |                            |
      |                              |---------------------------->|                            |
      |                              |  (Dispatch Assignment)      |                            |
      |                              |                             4. Accepts & Picks Up        |
      |<-----------------------------------------------------------|                            |
      |   (Socket: orderStatusUpdated: PICKED)                     |                            |
      |                                                            5. Delivers Order            |
      |<-----------------------------------------------------------|                            |
      |   (Socket: orderStatusUpdated: DELIVERED)                  |                            |
      |                                                            |                            6. Audits Commission & Payout
```

---

## 2. Synchronization Matrix & Verification

| Lifecycle Stage | Customer Portal UI | Partner Portal UI | Delivery Portal UI | Admin Portal UI | Synchronization Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Order Placed** | Shows "Pending Confirmation" | Looping sound alarm & accept modal | In unassigned order pool | Appears in `/AllOrders` | **Verified Synchronous** |
| **Order Accepted** | Updates timeline to "Preparing" | Order moves to active kitchen list | Awaiting ready state | Status shows `preparing` | **Verified Synchronous** |
| **Order Ready** | Updates to "Food is Ready" | Kitchen marks complete | Driver receives dispatch prompt | Status shows `ready` | **Verified Synchronous** |
| **Order Pickup** | Shows driver details & live GPS | Removed from active kitchen | Driver UI shows customer map | Status shows `picked_up` | **Blocked for role 'delivery'** |
| **Delivered** | Order marked Delivered; review popup | Net earning added to balance | Delivery fee added to wallet | Financials updated in `/Payouts` | **Verified Synchronous** |

---

## 3. Workflow Failure Points
1. **Rider Acceptance Obstacle:** If driver account has `role: 'delivery'`, `/delivery/pick/:id` returns 403 Forbidden, stalling the order at the pickup stage.
2. **Cancellation Sync:** Customer order cancellation before partner acceptance updates order status, but does not notify rider if dispatch was pre-triggered.
