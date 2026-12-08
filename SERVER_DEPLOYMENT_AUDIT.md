# SERVER & DEPLOYMENT AUDIT — RUCHI BAZAAR

## 1. Observed Production Environment (From User-Shared VPS Diagnostics)
- **OS & Hosting:** Ubuntu Linux VPS (`3.8 GiB` RAM, `3.8 GiB` + `2 GiB` Swap, `61G` disk with `32G` free / `46%` used).
- **Process Manager:** PM2 running `ruchi-backend`, `ruchi-customer`, `ruchi-admin`, `ruchi-delivery`, `ruchi-mainadmin` (plus other co-hosted apps on the same VPS, ~50–53% RAM usage).
- **Node.js Runtime:** `v24.21.0` observed on VPS.

## 2. Deployment Risks & Limitations
1. **DEP-01 (MEDIUM) — Multi-Tenant Resource Contention:** 19+ PM2 processes share 3.8 GiB RAM on a single VPS; a memory spike in one app can trigger OOM or swap thrashing across all portals.
2. **DEP-02 (MEDIUM) — `ruchi-backend` Single-Instance Socket.io:** Running Socket.io without a Redis adapter prevents horizontal clustering across multiple CPU cores.
3. **DEP-03 (UNTESTED — Requires Direct Server Access):** Live Nginx/aaPanel vhost configs, UFW firewall rules, SSL cert expiry, MySQL remote bind-address, and automated offsite backup cron jobs could not be inspected from the local Windows workspace and are marked **NOT TESTED**.
