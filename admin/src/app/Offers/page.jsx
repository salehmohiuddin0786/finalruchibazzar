"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import {
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Tag,
  Percent,
  Clock,
  CheckCircle,
  Search,
  X,
  AlertTriangle,
  LayoutGrid,
  List,
  Copy,
  Check,
  RefreshCw,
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

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000").replace(/\/api\/?$/, "");

const DeleteModal = ({ isOpen, onClose, onConfirm, offerTitle }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-md p-6 animate-page-in">
        <div className="w-11 h-11 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="text-red-600 w-5 h-5" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 text-center">Delete Offer</h3>
        <p className="text-xs sm:text-sm text-gray-500 text-center mt-2 mb-6">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-gray-800">&quot;{offerTitle}&quot;</span>?
          Customers will no longer be able to apply this coupon code.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            Delete Offer
          </button>
        </div>
      </div>
    </div>
  );
};

const OfferFormModal = ({
  isOpen,
  mode, // "create" | "edit"
  offerState,
  setOfferState,
  onClose,
  onSubmit,
  submitting,
  error,
}) => {
  if (!isOpen) return null;

  const isEdit = mode === "edit";

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative min-h-screen flex items-center justify-center p-3 sm:p-4">
        <div className="relative bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-lg animate-page-in">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEdit ? "Edit Promotional Offer" : "Create Promotional Offer"}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Configure coupon code, discount percentage, and validity dates
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={onSubmit} className="p-5 space-y-4">
            {error && <FeedbackBanner type="error" message={error} />}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Offer Title *
              </label>
              <input
                type="text"
                name="title"
                value={offerState.title}
                onChange={(e) =>
                  setOfferState((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., Weekend Special 20% Off"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  name="couponCode"
                  value={offerState.couponCode}
                  onChange={(e) =>
                    setOfferState((prev) => ({
                      ...prev,
                      couponCode: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
                    }))
                  }
                  placeholder="RUCHI20"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-mono font-bold text-gray-900 uppercase focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Discount (%) *
                </label>
                <input
                  type="number"
                  name="discountPercent"
                  min="1"
                  max="100"
                  value={offerState.discountPercent}
                  onChange={(e) =>
                    setOfferState((prev) => ({ ...prev, discountPercent: e.target.value }))
                  }
                  placeholder="20"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Valid From *
                </label>
                <input
                  type="date"
                  name="validFrom"
                  value={offerState.validFrom}
                  onChange={(e) =>
                    setOfferState((prev) => ({ ...prev, validFrom: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:border-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Valid To *
                </label>
                <input
                  type="date"
                  name="validTo"
                  value={offerState.validTo}
                  onChange={(e) =>
                    setOfferState((prev) => ({ ...prev, validTo: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:border-red-500 outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 border border-gray-200">
              <div>
                <p className="text-sm font-semibold text-gray-900">Offer Active</p>
                <p className="text-xs text-gray-500">Allow customers to redeem this coupon</p>
              </div>
              <input
                type="checkbox"
                checked={offerState.isActive}
                onChange={(e) =>
                  setOfferState((prev) => ({ ...prev, isActive: e.target.checked }))
                }
                className="w-4 h-4 accent-red-600 rounded"
              />
            </div>

            <div className="flex gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                {submitting
                  ? "Saving..."
                  : isEdit
                  ? "Save Changes"
                  : "Create Offer"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default function Offers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [copiedCode, setCopiedCode] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);

  const [newOffer, setNewOffer] = useState({
    title: "",
    couponCode: "",
    discountPercent: "",
    validFrom: "",
    validTo: "",
    isActive: true,
  });

  const [editOffer, setEditOffer] = useState({
    title: "",
    couponCode: "",
    discountPercent: "",
    validFrom: "",
    validTo: "",
    isActive: true,
  });

  const fetchOffers = async () => {
    try {
      setLoading(true);
      setPageError("");
      const res = await axios.get(`${API}/api/offers`);
      setOffers(res.data.data || res.data || []);
    } catch (err) {
      console.error("Error fetching offers:", err);
      setPageError("Failed to load promotional offers.");
      setOffers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const validateOfferPayload = (offer) => {
    if (!offer.title?.trim()) return "Offer title is required.";
    if (!offer.couponCode?.trim()) return "Coupon code is required.";
    const discountValue = Number(offer.discountPercent);
    if (isNaN(discountValue) || discountValue <= 0 || discountValue > 100) {
      return "Discount percentage must be between 1 and 100.";
    }
    if (!offer.validFrom || !offer.validTo) {
      return "Valid From and Valid To dates are required.";
    }
    if (new Date(offer.validTo) <= new Date(offer.validFrom)) {
      return "Valid To date must be after Valid From date.";
    }
    return null;
  };

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    const validationError = validateOfferPayload(newOffer);
    if (validationError) {
      setModalError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      setModalError("");
      const offerData = {
        title: newOffer.title.trim(),
        couponCode: newOffer.couponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
        discountPercent: Number(newOffer.discountPercent),
        validFrom: new Date(newOffer.validFrom).toISOString(),
        validTo: new Date(newOffer.validTo).toISOString(),
        isActive: newOffer.isActive,
      };

      await axios.post(`${API}/api/offers`, offerData, {
        headers: { "Content-Type": "application/json" },
      });

      await fetchOffers();
      setShowCreateForm(false);
      setNewOffer({
        title: "",
        couponCode: "",
        discountPercent: "",
        validFrom: "",
        validTo: "",
        isActive: true,
      });
      showToast("Promotional offer created successfully.");
    } catch (err) {
      setModalError(err.response?.data?.message || "Failed to create offer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditOffer = async (e) => {
    e.preventDefault();
    if (!selectedOffer) return;

    const validationError = validateOfferPayload(editOffer);
    if (validationError) {
      setModalError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      setModalError("");
      const offerData = {
        title: editOffer.title.trim(),
        couponCode: editOffer.couponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
        discountPercent: Number(editOffer.discountPercent),
        validFrom: new Date(editOffer.validFrom).toISOString(),
        validTo: new Date(editOffer.validTo).toISOString(),
        isActive: editOffer.isActive,
      };

      await axios.put(`${API}/api/offers/${selectedOffer.id}`, offerData, {
        headers: { "Content-Type": "application/json" },
      });

      await fetchOffers();
      setShowEditForm(false);
      setSelectedOffer(null);
      showToast("Promotional offer updated.");
    } catch (err) {
      setModalError(err.response?.data?.message || "Failed to update offer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOffer = async () => {
    if (!selectedOffer) return;
    try {
      setSubmitting(true);
      await axios.delete(`${API}/api/offers/${selectedOffer.id}`);
      await fetchOffers();
      setShowDeleteModal(false);
      setSelectedOffer(null);
      showToast("Offer deleted.");
    } catch (err) {
      setPageError(err.response?.data?.message || "Error deleting offer");
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (offer) => {
    setSelectedOffer(offer);
    setEditOffer({
      title: offer.title,
      couponCode: offer.couponCode,
      discountPercent: offer.discountPercent,
      validFrom: offer.validFrom?.split("T")[0] || "",
      validTo: offer.validTo?.split("T")[0] || "",
      isActive: offer.isActive,
    });
    setModalError("");
    setShowEditForm(true);
  };

  const getOfferStatus = (offer) => {
    const now = new Date();
    const from = new Date(offer.validFrom);
    const to = new Date(offer.validTo);
    if (!offer.isActive) return "inactive";
    if (to < now) return "expired";
    if (from > now) return "upcoming";
    return "active";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 1800);
  };

  const stats = {
    total: offers.length,
    active: offers.filter((o) => getOfferStatus(o) === "active").length,
    upcoming: offers.filter((o) => getOfferStatus(o) === "upcoming").length,
    expired: offers.filter((o) => getOfferStatus(o) === "expired").length,
  };

  const filteredOffers = offers.filter((offer) => {
    const matchesSearch =
      offer.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.couponCode?.toLowerCase().includes(searchTerm.toLowerCase());
    const status = getOfferStatus(offer);
    const matchesStatus = statusFilter === "all" || status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <PartnerShell
      title="Offers & Promotions"
      subtitle="Create discount coupons and seasonal campaigns to boost orders"
    >
      <PageHeader
        title="Offers & Coupons"
        description="Manage promotional codes, percentage discounts, and campaign schedules."
        breadcrumbs={[{ label: "Offers & Promos" }]}
        actions={
          <>
            <button
              onClick={fetchOffers}
              disabled={loading}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-700 inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={() => {
                setModalError("");
                setShowCreateForm(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Offer</span>
            </button>
          </>
        }
      />

      <FeedbackBanner type="success" message={toastMessage} onDismiss={() => setToastMessage("")} />
      <FeedbackBanner type="error" message={pageError} onRetry={fetchOffers} onDismiss={() => setPageError("")} />

      {loading ? (
        <SkeletonGrid count={4} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KpiCard label="Total Offers" value={stats.total} subtext="All campaigns" icon={Tag} tone="neutral" />
          <KpiCard label="Active Now" value={stats.active} subtext="Live at checkout" icon={CheckCircle} tone="emerald" />
          <KpiCard label="Upcoming" value={stats.upcoming} subtext="Scheduled future" icon={Clock} tone="blue" />
          <KpiCard label="Expired" value={stats.expired} subtext="Past end date" icon={Calendar} tone="amber" />
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by offer title or coupon code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium text-gray-800 outline-none focus:border-red-500"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="upcoming">Upcoming</option>
            <option value="expired">Expired</option>
            <option value="inactive">Inactive</option>
          </select>

          <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "grid" ? "bg-white text-red-600 shadow-xs" : "text-gray-500"
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "list" ? "bg-white text-red-600 shadow-xs" : "text-gray-500"
              }`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Offers List */}
      {loading ? (
        <SkeletonGrid count={3} cols="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" />
      ) : filteredOffers.length === 0 ? (
        <EmptyState
          icon={Percent}
          title="No offers found"
          description="Create your first promotional coupon code to attract more customer orders."
          action={
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Create Offer
            </button>
          }
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOffers.map((offer) => {
            const status = getOfferStatus(offer);
            return (
              <div
                key={offer.id}
                className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs hover:shadow-md hover:border-gray-300/80 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 border border-red-100 text-red-700 text-xs font-bold">
                      <Percent className="w-3.5 h-3.5" />
                      {offer.discountPercent}% OFF
                    </span>
                    <StatusBadge status={status === "expired" || status === "upcoming" ? "pending" : status} label={status} />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-gray-900 truncate">
                      {offer.title}
                    </h3>
                    <div className="mt-2 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-50 border border-dashed border-gray-300">
                      <span className="font-mono text-sm font-bold text-gray-900 tracking-wider">
                        {offer.couponCode}
                      </span>
                      <button
                        onClick={() => copyCode(offer.couponCode)}
                        className="text-xs font-semibold text-red-600 hover:text-red-700 inline-flex items-center gap-1"
                      >
                        {copiedCode === offer.couponCode ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>
                      {formatDate(offer.validFrom)} – {formatDate(offer.validTo)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => openEditModal(offer)}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setSelectedOffer(offer);
                      setShowDeleteModal(true);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Offer</th>
                  <th className="px-4 py-3 text-left font-semibold">Code</th>
                  <th className="px-4 py-3 text-left font-semibold">Discount</th>
                  <th className="px-4 py-3 text-left font-semibold">Validity</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOffers.map((offer) => {
                  const status = getOfferStatus(offer);
                  return (
                    <tr key={offer.id} className="hover:bg-gray-50/60">
                      <td className="px-4 py-3 font-semibold text-gray-900">{offer.title}</td>
                      <td className="px-4 py-3 font-mono font-bold text-gray-800">{offer.couponCode}</td>
                      <td className="px-4 py-3 font-bold text-red-600">{offer.discountPercent}%</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                        {formatDate(offer.validFrom)} – {formatDate(offer.validTo)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={status === "expired" || status === "upcoming" ? "pending" : status} label={status} />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => openEditModal(offer)}
                            className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                            aria-label="Edit offer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedOffer(offer);
                              setShowDeleteModal(true);
                            }}
                            className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                            aria-label="Delete offer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <OfferFormModal
        isOpen={showCreateForm}
        mode="create"
        offerState={newOffer}
        setOfferState={setNewOffer}
        onClose={() => setShowCreateForm(false)}
        onSubmit={handleCreateOffer}
        submitting={submitting}
        error={modalError}
      />

      <OfferFormModal
        isOpen={showEditForm}
        mode="edit"
        offerState={editOffer}
        setOfferState={setEditOffer}
        onClose={() => {
          setShowEditForm(false);
          setSelectedOffer(null);
        }}
        onSubmit={handleEditOffer}
        submitting={submitting}
        error={modalError}
      />

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedOffer(null);
        }}
        onConfirm={handleDeleteOffer}
        offerTitle={selectedOffer?.title || ""}
      />
    </PartnerShell>
  );
}
