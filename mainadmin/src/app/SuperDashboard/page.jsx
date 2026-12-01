"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ClipboardCheck,
  FileBarChart,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Users,
  Store,
  ShoppingBag,
  CreditCard,
  FileText,
  AlertCircle,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import SuperLayout from "../SuperLayout/page";
import { StatusBadge } from "../components/AdminFeaturePage";
import { useMainAdminData } from "../lib/useMainAdminData";
import { parseCurrency } from "../data/mainAdmin";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const getStatIcon = (label = "") => {
  if (label.includes("Restaurant")) return Store;
  if (label.includes("Customer")) return Users;
  if (label.includes("Delivery")) return Users;
  if (label.includes("Order")) return ShoppingBag;
  if (label.includes("Revenue") || label.includes("Payout")) return CreditCard;
  if (label.includes("GST")) return FileText;
  if (label.includes("Fraud") || label.includes("Cancel")) return ShieldAlert;
  if (label.includes("Support")) return AlertCircle;
  return TrendingUp;
};

const iconTones = [
  "bg-emerald-50 text-emerald-600 border-emerald-100",
  "bg-blue-50 text-blue-600 border-blue-100",
  "bg-amber-50 text-amber-600 border-amber-100",
  "bg-rose-50 text-rose-600 border-rose-100",
];

export default function SuperDashboard() {
  const { data, loading, error, refresh } = useMainAdminData("/mainadmin/dashboard");
  const { rows: orderRows, refresh: refreshOrders } = useMainAdminData("/mainadmin/orders");
  const { rows: payoutRows, refresh: refreshPayouts } = useMainAdminData("/mainadmin/payouts");
  const [rangeFilter, setRangeFilter] = useState("all");

  const stats = data?.stats || [];
  const actions = data?.actions || [];
  const restaurants = data?.restaurantApplications || [];
  const auditLogs = data?.auditLogs || [];

  const handleRefreshAll = () => {
    refresh();
    refreshOrders();
    refreshPayouts();
  };

  const pendingPayoutsCount = useMemo(
    () => payoutRows.filter((p) => String(p.status || "").toLowerCase() === "pending").length,
    [payoutRows]
  );

  // Order status distribution from real orders
  const orderStatusCounts = useMemo(() => {
    const counts = { Delivered: 0, Preparing: 0, Pending: 0, Cancelled: 0 };
    orderRows.forEach((o) => {
      const s = String(o.status || "").toLowerCase();
      if (s === "delivered") counts.Delivered += 1;
      else if (s === "cancelled" || s === "rejected") counts.Cancelled += 1;
      else if (s === "preparing" || s === "ready" || s === "on the way") counts.Preparing += 1;
      else counts.Pending += 1;
    });
    return counts;
  }, [orderRows]);

  // Top restaurant revenue distribution from real orders
  const revenueByRestaurant = useMemo(() => {
    const map = new Map();
    orderRows.slice(0, 50).forEach((o) => {
      const name = o.restaurant || "Restaurant";
      const val = parseCurrency(o.total || o.amount || 0);
      map.set(name, (map.get(name) || 0) + val);
    });
    const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    return {
      labels: sorted.length ? sorted.map(([name]) => name.slice(0, 14)) : ["No Orders"],
      values: sorted.length ? sorted.map(([, val]) => val) : [0],
    };
  }, [orderRows]);

  const barData = {
    labels: revenueByRestaurant.labels,
    datasets: [
      {
        label: "Order Volume (₹)",
        data: revenueByRestaurant.values,
        backgroundColor: "#059669",
        borderRadius: 8,
        maxBarThickness: 36,
      },
    ],
  };

  const doughnutData = {
    labels: Object.keys(orderStatusCounts),
    datasets: [
      {
        data: Object.values(orderStatusCounts),
        backgroundColor: ["#059669", "#f59e0b", "#3b82f6", "#e11d48"],
        borderWidth: 0,
      },
    ],
  };

  const recentOrders = useMemo(() => {
    if (rangeFilter === "pending") {
      return orderRows.filter((o) => String(o.status || "").toLowerCase() === "pending").slice(0, 6);
    }
    return orderRows.slice(0, 6);
  }, [orderRows, rangeFilter]);

  return (
    <SuperLayout>
      <div className="min-w-0 space-y-6">
        {/* Header Section */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Platform Command Center
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
              Live operational overview across restaurants, customers, orders, payouts, and compliance.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/Payouts"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Wallet className="h-4 w-4 text-emerald-600" />
              <span>Payouts ({pendingPayoutsCount})</span>
            </Link>
            <button
              onClick={handleRefreshAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 shadow-xs transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-medium text-rose-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={handleRefreshAll}
              className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-rose-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* KPI Stats Grid */}
        {loading && stats.length === 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3 animate-pulse">
                <div className="h-3 w-20 bg-slate-200 rounded" />
                <div className="h-7 w-24 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {stats.map((stat, index) => {
              const Icon = getStatIcon(stat.label);
              const tone = iconTones[index % iconTones.length];
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs hover:shadow-md hover:border-slate-300/80 transition-all flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
                      {stat.label}
                    </p>
                    <div className={`p-2 rounded-xl border shrink-0 ${tone}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
                    {stat.value}
                  </p>
                  {stat.change && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <TrendingUp className="h-3 w-3 text-emerald-600" />
                      {stat.change}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {actions.map((action, index) => {
            const icons = [ClipboardCheck, ShieldAlert, FileBarChart];
            const Icon = icons[index % icons.length];
            const tone = iconTones[index % iconTones.length];

            return (
              <Link
                key={action.href}
                href={action.href}
                className="group rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-emerald-200 transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`p-2.5 rounded-xl border shrink-0 ${tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{action.label}</p>
                    <p className="text-lg font-bold text-emerald-700 mt-0.5">{action.count}</p>
                  </div>
                </div>
                <div className="p-2 rounded-full bg-slate-50 group-hover:bg-emerald-50 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Analytics Charts Row */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Top Restaurants by Order Volume
                </h2>
                <p className="text-xs text-slate-500">
                  Cumulative revenue across recent platform orders
                </p>
              </div>
              <Link
                href="/Reports"
                className="text-xs font-semibold text-emerald-600 hover:underline"
              >
                Full Reports
              </Link>
            </div>
            <div className="h-64">
              <Bar
                data={barData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true, grid: { color: "#f1f5f9" } },
                    x: { grid: { display: false } },
                  },
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="mb-3">
              <h2 className="text-base font-bold text-slate-900">Order Status Mix</h2>
              <p className="text-xs text-slate-500">
                Real-time distribution across {orderRows.length} orders
              </p>
            </div>
            <div className="h-52 flex items-center justify-center">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: "65%",
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: { boxWidth: 10, font: { size: 11 } },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Platform Orders</h2>
              <p className="text-xs text-slate-500">Latest live transactions across all partners</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={rangeFilter}
                onChange={(e) => setRangeFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Recent</option>
                <option value="pending">Pending Only</option>
              </select>
              <Link
                href="/AllOrders"
                className="text-xs font-semibold text-emerald-600 hover:underline px-2"
              >
                View All
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold">Order</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Restaurant</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Customer</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Total</th>
                  <th className="px-4 py-2.5 text-center font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No recent orders found.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order, idx) => (
                    <tr key={order.id || idx} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                        {order.orderNumber || `#${order.id}`}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{order.restaurant || "N/A"}</td>
                      <td className="px-4 py-2.5 text-slate-600">{order.customer || "Customer"}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-900 whitespace-nowrap">
                        {order.total || order.amount || "₹0"}
                      </td>
                      <td className="px-4 py-2.5 text-center whitespace-nowrap">
                        <StatusBadge value={order.status || "Pending"} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Two Column Bottom Queues */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Restaurant Approval Queue */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">Restaurant Applications</h2>
                <p className="text-xs text-slate-500">Latest vendor onboarding submissions</p>
              </div>
              {restaurants.length > 0 && (
                <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  {restaurants.length} recent
                </span>
              )}
            </div>
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {restaurants.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  No pending restaurant applications
                </div>
              ) : (
                restaurants.map((restaurant) => (
                  <div
                    key={restaurant.id}
                    className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {restaurant.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {restaurant.city} • {restaurant.documents}
                      </p>
                    </div>
                    <StatusBadge value={restaurant.status} />
                  </div>
                ))
              )}
            </div>
            <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3">
              <Link
                href="/ManageVendors"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
              >
                View all restaurants
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Latest Audit Logs */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Latest Audit Logs</h2>
                <p className="text-xs text-slate-500">Recent administrative and security events</p>
              </div>
              <ShieldAlert className="h-5 w-5 text-slate-400" />
            </div>
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {auditLogs.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  No audit logs available
                </div>
              ) : (
                auditLogs.slice(0, 8).map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-4 hover:bg-slate-50/70">
                    <div className="rounded-lg bg-slate-100 p-1.5 mt-0.5 shrink-0">
                      <AlertTriangle className="h-3.5 w-3.5 text-slate-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {log.action}
                        </p>
                        <span className="text-[11px] text-slate-400 shrink-0">{log.time}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        by <span className="font-medium text-slate-700">{log.admin}</span>
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3">
              <Link
                href="/AuditLogs"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
              >
                View full audit trail
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </SuperLayout>
  );
}
