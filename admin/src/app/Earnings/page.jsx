"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  DollarSign,
  Download,
  Wallet,
  CreditCard,
  Banknote,
  RefreshCw,
  Building,
  Clock,
  ShieldCheck,
  X,
  FileSpreadsheet,
  TrendingUp,
} from "lucide-react";
import {
  PartnerShell,
  PageHeader,
  KpiCard,
  StatusBadge,
  EmptyState,
  FeedbackBanner,
  SkeletonGrid,
} from "../components/PartnerUI";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000/api";

const formatINR = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function EarningsPage() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [earningsData, setEarningsData] = useState({
    summary: {
      todayEarnings: 0,
      weekEarnings: 0,
      monthEarnings: 0,
      grossFoodSales: 0,
      totalCommission: 0,
      netEarnings: 0,
      availableBalance: 0,
      pendingSettlement: 0,
      totalPaidOut: 0,
    },
    bankDetails: {
      accountHolderName: "",
      bankName: "",
      accountNumberMasked: "",
      hasFullAccount: false,
      ifscCode: "",
      upiId: "",
    },
    ordersBreakdown: [],
    payoutHistory: [],
  });

  const [activeTab, setActiveTab] = useState("orders");
  const [timeFilter, setTimeFilter] = useState("all");
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutInputAmount, setPayoutInputAmount] = useState("");
  const [submittingPayout, setSubmittingPayout] = useState(false);

  const fetchEarnings = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setIsRefreshing(true);
      else setIsLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/Login");
          return;
        }

        const res = await fetch(`${API_URL}/partner/earnings`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) {
          if (res.status === 401) {
            localStorage.clear();
            router.push("/Login");
            return;
          }
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || "Failed to load financial records");
        }

        const data = await res.json();
        if (data.success) {
          setEarningsData(data);
        }
      } catch (err) {
        console.error("Fetch earnings error:", err);
        setError(err.message || "Unable to retrieve earnings ledger.");
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  const handleRequestPayout = async (e) => {
    e.preventDefault();
    const reqAmount = Number(payoutInputAmount);

    if (!reqAmount || reqAmount < 100) {
      setError("Minimum payout request is ₹100");
      return;
    }

    if (reqAmount > earningsData.summary.availableBalance) {
      setError(
        `Cannot request more than your available balance of ${formatINR(
          earningsData.summary.availableBalance
        )}`
      );
      return;
    }

    setSubmittingPayout(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/partner/payout-request`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: reqAmount }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Payout request failed");
      }

      setSuccessMessage(
        `Payout request ${data.payout?.payoutNumber || ""} submitted successfully.`
      );
      setShowPayoutModal(false);
      setPayoutInputAmount("");
      fetchEarnings(true);
      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (err) {
      setError(err.message || "Failed to submit payout request");
    } finally {
      setSubmittingPayout(false);
    }
  };

  const exportCSV = () => {
    const rows = [
      [
        "Order ID",
        "Date",
        "Customer",
        "Food Subtotal",
        "Discount",
        "Commission Rate (%)",
        "Commission Deducted",
        "Net Restaurant Earning",
        "Earning Status",
      ],
      ...earningsData.ordersBreakdown.map((item) => [
        item.orderNumber,
        new Date(item.date).toLocaleDateString("en-IN"),
        `"${item.customerName}"`,
        item.grossFoodSales,
        item.discountAmount,
        `${item.commissionRate}%`,
        item.commissionDeducted,
        item.netRestaurantEarning,
        item.status,
      ]),
    ];

    const csvContent =
      "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ruchi_bazaar_earnings_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredOrders = earningsData.ordersBreakdown.filter((order) => {
    if (timeFilter === "all") return true;
    const orderDate = new Date(order.date);
    const now = new Date();
    if (timeFilter === "today") {
      return orderDate.toDateString() === now.toDateString();
    }
    if (timeFilter === "week") {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return orderDate >= oneWeekAgo;
    }
    if (timeFilter === "month") {
      return (
        orderDate.getMonth() === now.getMonth() &&
        orderDate.getFullYear() === now.getFullYear()
      );
    }
    return true;
  });

  const { summary, bankDetails, payoutHistory } = earningsData;

  return (
    <PartnerShell
      title="Earnings & Payouts"
      subtitle="Real-time financial ledger, commission breakdown, and bank settlements"
    >
      <PageHeader
        title="Earnings & Settlements"
        description="Track gross food sales, 2% platform commission deductions, and payout transfers."
        breadcrumbs={[{ label: "Earnings & Payouts" }]}
        actions={
          <>
            <button
              onClick={() => fetchEarnings(true)}
              disabled={isRefreshing}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-700 inline-flex items-center gap-1.5 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={exportCSV}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-700 inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => {
                setPayoutInputAmount(
                  summary.availableBalance > 0 ? String(summary.availableBalance) : "100"
                );
                setShowPayoutModal(true);
              }}
              disabled={summary.availableBalance < 100}
              className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs disabled:opacity-50 transition-colors"
            >
              <Wallet className="w-4 h-4" />
              <span>Request Payout</span>
            </button>
          </>
        }
      />

      <FeedbackBanner
        type="success"
        message={successMessage}
        onDismiss={() => setSuccessMessage("")}
      />
      <FeedbackBanner
        type="error"
        message={error}
        onRetry={() => fetchEarnings(true)}
        onDismiss={() => setError("")}
      />

      {/* Primary KPI Grid */}
      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KpiCard
            label="Available Balance"
            value={formatINR(summary.availableBalance)}
            subtext="Ready for withdrawal"
            icon={Wallet}
            tone="emerald"
          />
          <KpiCard
            label="Net Earnings"
            value={formatINR(summary.netEarnings)}
            subtext={`Today: ${formatINR(summary.todayEarnings)}`}
            icon={TrendingUp}
            tone="red"
          />
          <KpiCard
            label="Gross Food Sales"
            value={formatINR(summary.grossFoodSales)}
            subtext={`Commission: -${formatINR(summary.totalCommission)}`}
            icon={DollarSign}
            tone="blue"
          />
          <KpiCard
            label="Pending Settlement"
            value={formatINR(summary.pendingSettlement)}
            subtext={`Paid out: ${formatINR(summary.totalPaidOut)}`}
            icon={Clock}
            tone="amber"
          />
        </div>
      )}

      {/* Bank Settlement Card */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-100 text-red-600 shrink-0">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-gray-900">
                Settlement Bank Account
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                <ShieldCheck className="w-3 h-3" />
                Verified
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              {bankDetails.bankName || "Bank not configured"}{" "}
              {bankDetails.accountNumberMasked ? `• ${bankDetails.accountNumberMasked}` : ""}
              {bankDetails.ifscCode ? ` • IFSC: ${bankDetails.ifscCode}` : ""}
            </p>
            {bankDetails.upiId && (
              <p className="text-xs text-gray-500 mt-0.5">UPI ID: {bankDetails.upiId}</p>
            )}
          </div>
        </div>

        <button
          onClick={() => router.push("/Profile")}
          className="px-3.5 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-700 shrink-0 transition-colors"
        >
          Update Bank Details
        </button>
      </div>

      {/* Tabs & Filters */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-gray-100 p-1 self-start">
            <button
              onClick={() => setActiveTab("orders")}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === "orders"
                  ? "bg-white text-gray-900 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Order Earnings ({filteredOrders.length})
            </button>
            <button
              onClick={() => setActiveTab("payouts")}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === "payouts"
                  ? "bg-white text-gray-900 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Payout History ({payoutHistory.length})
            </button>
          </div>

          {activeTab === "orders" && (
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium text-gray-800 outline-none focus:border-red-500"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">This Month</option>
            </select>
          )}
        </div>

        {activeTab === "orders" ? (
          filteredOrders.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={FileSpreadsheet}
                title="No order earnings recorded"
                description="Completed orders and their commission breakdowns will appear here."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">Order</th>
                    <th className="px-4 py-3 text-left font-semibold">Customer</th>
                    <th className="px-4 py-3 text-right font-semibold">Gross Sales</th>
                    <th className="px-4 py-3 text-right font-semibold">Commission</th>
                    <th className="px-4 py-3 text-right font-semibold">Net Earning</th>
                    <th className="px-4 py-3 text-center font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-bold text-gray-900 block">
                          #{row.orderNumber}
                        </span>
                        <span className="text-[11px] text-gray-500">
                          {new Date(row.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700 font-medium">
                        {row.customerName}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-700 whitespace-nowrap">
                        {formatINR(row.grossFoodSales)}
                      </td>
                      <td className="px-4 py-3 text-right text-amber-700 font-medium whitespace-nowrap">
                        -{formatINR(row.commissionDeducted)} ({row.commissionRate}%)
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-700 whitespace-nowrap">
                        {formatINR(row.netRestaurantEarning)}
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <StatusBadge status={row.status || "completed"} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : payoutHistory.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Banknote}
              title="No payout requests yet"
              description="Once your available balance reaches ₹100, you can request a settlement to your linked bank account."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Payout Ref</th>
                  <th className="px-4 py-3 text-left font-semibold">Requested On</th>
                  <th className="px-4 py-3 text-right font-semibold">Amount</th>
                  <th className="px-4 py-3 text-left font-semibold">UTR / Reference</th>
                  <th className="px-4 py-3 text-center font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payoutHistory.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-4 py-3 font-bold text-gray-900 whitespace-nowrap">
                      {p.payoutNumber || `PAY-${p.id}`}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {new Date(p.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-gray-900 whitespace-nowrap">
                      {formatINR(p.amount)}
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-mono text-xs">
                      {p.utrNumber || p.transactionId || "Processing"}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <StatusBadge status={p.status || "pending"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payout Request Modal */}
      {showPayoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs"
            onClick={() => setShowPayoutModal(false)}
          />
          <div className="relative bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-md p-6 animate-page-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-lg font-bold text-gray-900">Request Bank Payout</h3>
              <button
                onClick={() => setShowPayoutModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRequestPayout} className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200 flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">
                  Available Balance
                </span>
                <span className="text-base font-bold text-emerald-700">
                  {formatINR(summary.availableBalance)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Payout Amount (₹)
                </label>
                <input
                  type="number"
                  min="100"
                  step="0.01"
                  max={summary.availableBalance}
                  value={payoutInputAmount}
                  onChange={(e) => setPayoutInputAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none"
                  required
                />
                <p className="text-[11px] text-gray-500 mt-1">Minimum withdrawal: ₹100.00</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPayoutModal(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPayout}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold disabled:opacity-50"
                >
                  {submittingPayout ? "Submitting..." : "Confirm Payout"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PartnerShell>
  );
}
