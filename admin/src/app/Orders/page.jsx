"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Download,
  CheckCircle,
  Clock,
  XCircle,
  Truck,
  Package,
  User,
  Phone,
  MapPin,
  ChevronRight,
  RefreshCw,
  X,
  SlidersHorizontal,
  AlertCircle,
  Volume2,
  VolumeX,
  Mail,
  CreditCard,
  Home,
  Info,
  ExternalLink,
  ChefHat,
  Utensils,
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

const getEffectiveApiUrl = () => {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host.includes("ruchibazaar.in") || host.includes("ruchibazaar.com")) {
      return "https://api.ruchibazaar.in/api";
    }
  }
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000/api";
};

const API_URL = getEffectiveApiUrl();
const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");

const loadCdnSocket = () =>
  new Promise((resolve, reject) => {
    if (window.io) return resolve(window.io);
    const script = document.createElement("script");
    script.src = "https://cdn.socket.io/4.7.5/socket.io.min.js";
    script.async = true;
    script.onload = () => resolve(window.io);
    script.onerror = () => reject(new Error("Unable to load live tracking"));
    document.body.appendChild(script);
  });

const ensureSocketIo = () =>
  new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject(new Error("Socket is not available"));
    if (window.io) return resolve(window.io);

    const existingScript = document.querySelector("script[data-ruchi-socket]");
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(window.io), { once: true });
      existingScript.addEventListener(
        "error",
        () => {
          loadCdnSocket().then(resolve).catch(reject);
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = `${SOCKET_URL}/socket.io/socket.io.js`;
    script.async = true;
    script.dataset.ruchiSocket = "true";
    script.onload = () => resolve(window.io);
    script.onerror = () => {
      loadCdnSocket().then(resolve).catch(reject);
    };
    document.body.appendChild(script);
  });

const formatMoney = (value) => `₹${Number(value || 0).toFixed(2)}`;

const getStatusKey = (status) => {
  const keyMap = {
    pending: "pending",
    confirmed: "confirmed",
    preparing: "preparing",
    ready: "ready",
    "on the way": "onTheWay",
    delivered: "delivered",
    cancelled: "cancelled",
  };
  return keyMap[status?.toLowerCase()] || "pending";
};

const getOrderLatLng = (order) => {
  const lat =
    order?.latitude ||
    order?.lat ||
    order?.deliveryLatitude ||
    order?.deliveryLat ||
    order?.deliveryAddress?.latitude ||
    order?.deliveryAddress?.lat;

  const lng =
    order?.longitude ||
    order?.lng ||
    order?.deliveryLongitude ||
    order?.deliveryLng ||
    order?.deliveryAddress?.longitude ||
    order?.deliveryAddress?.lng;

  if (!lat || !lng) return null;
  return { lat, lng };
};

const getManualAddress = (order) => {
  if (typeof order?.deliveryAddress === "string") {
    return order.deliveryAddress;
  }

  if (order?.deliveryAddress) {
    const address = order.deliveryAddress;
    return [
      address.houseNo,
      address.houseNumber,
      address.flatNo,
      address.street,
      address.streetAddress,
      address.road,
      address.colonyName,
      address.areaName,
      address.landmark ? `Landmark: ${address.landmark}` : "",
      address.city,
      address.cityName,
      address.state,
      address.stateName,
      address.pincode,
      address.postcode,
    ]
      .filter(Boolean)
      .join(", ");
  }

  return order?.address || "No address provided";
};

const getMapLink = (order) => {
  const coordinates = getOrderLatLng(order);
  if (coordinates) {
    return `https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}`;
  }
  const address = getManualAddress(order);
  if (address && address !== "No address provided") {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  }
  return null;
};

const getDeliveryTrackingLatLng = (order) => {
  const lat = order?.deliveryLat || order?.deliveryLatitude;
  const lng = order?.deliveryLng || order?.deliveryLongitude;
  if (!lat || !lng) return null;
  return { lat, lng };
};

const OrderCard = ({
  order,
  isExpanded,
  onToggleDetails,
  onUpdateStatus,
  deliveryPartners = [],
}) => {
  const [updating, setUpdating] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [selectedPartnerId, setSelectedPartnerId] = useState(
    order.deliveryPartnerId ? String(order.deliveryPartnerId) : ""
  );

  useEffect(() => {
    let isMounted = true;
    queueMicrotask(() => {
      if (isMounted) {
        setSelectedPartnerId(order.deliveryPartnerId ? String(order.deliveryPartnerId) : "");
      }
    });
    return () => {
      isMounted = false;
    };
  }, [order.deliveryPartnerId]);

  const handleStatusUpdate = async (newStatus, options = {}) => {
    setUpdating(true);
    await onUpdateStatus(order.id, newStatus, options);
    setUpdating(false);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const manualAddress = getManualAddress(order);
  const mapLink = getMapLink(order);
  const coordinates = getOrderLatLng(order);
  const liveCoordinates = getDeliveryTrackingLatLng(order);
  const liveMapLink = liveCoordinates
    ? `https://www.google.com/maps?q=${liveCoordinates.lat},${liveCoordinates.lng}`
    : null;

  const statusLower = order.status?.toLowerCase() || "pending";

  return (
    <div
      className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
        isExpanded
          ? "border-red-300 shadow-md ring-1 ring-red-100"
          : "border-gray-200/80 shadow-xs hover:border-gray-300 hover:shadow-sm"
      }`}
    >
      {/* Summary Header Row */}
      <button
        type="button"
        onClick={onToggleDetails}
        className="w-full text-left p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/50 transition-colors"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 text-red-700 font-bold text-xs flex items-center justify-center shrink-0">
            #{order.id}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 truncate">
                Order #{order.orderNumber || `ORD-${order.id}`}
              </h3>
              <StatusBadge status={order.status} />
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500 mt-1 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                {formatDate(order.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-gray-400" />
                {order.customerDetails?.name || order.customer || "Customer"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 shrink-0">
          <div className="text-left sm:text-right">
            <p className="text-base sm:text-lg font-bold text-gray-900">
              {formatMoney(order.totalAmount)}
            </p>
            <p className="text-xs text-gray-500">{order.items?.length || 0} items</p>
          </div>
          <ChevronRight
            className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
              isExpanded ? "rotate-90 text-red-600" : ""
            }`}
          />
        </div>
      </button>

      {/* Expanded Order Details */}
      {isExpanded && (
        <div className="border-t border-gray-100 bg-gray-50/40 p-4 sm:p-5 space-y-5 animate-page-in">
          {/* Customer Details Grid */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-red-600" />
              Customer &amp; Payment Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white rounded-xl p-3 border border-gray-200/80">
                <p className="text-[11px] font-medium text-gray-500">Customer Name</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5 truncate">
                  {order.customerDetails?.name || order.customer || "N/A"}
                </p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-200/80">
                <p className="text-[11px] font-medium text-gray-500">Phone Number</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5 inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  {order.customerDetails?.phone || order.phone || "N/A"}
                </p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-200/80">
                <p className="text-[11px] font-medium text-gray-500">Email</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5 truncate inline-flex items-center gap-1.5 max-w-full">
                  <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{order.customerDetails?.email || "N/A"}</span>
                </p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-200/80">
                <p className="text-[11px] font-medium text-gray-500">Payment Method</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5 inline-flex items-center gap-1.5 capitalize">
                  <CreditCard className="w-3.5 h-3.5 text-red-600" />
                  {order.paymentMethod?.text ||
                    order.paymentMethod?.type ||
                    order.paymentMethod ||
                    "Cash on Delivery"}
                </p>
              </div>
            </div>
          </div>

          {/* Delivery Address & Map */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-red-600" />
              Delivery Address
            </h4>
            <div className="bg-white rounded-xl p-4 border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <Home className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm text-gray-800 leading-relaxed break-words">
                    {manualAddress}
                  </p>
                  {coordinates && (
                    <p className="text-xs text-gray-400 mt-1">
                      GPS: {coordinates.lat}, {coordinates.lng}
                    </p>
                  )}
                </div>
              </div>

              {mapLink && (
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-800 shrink-0 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-red-600" />
                  View on Map
                  <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
              )}
            </div>
          </div>

          {/* Live Delivery Partner Tracking */}
          {(order.deliveryPartnerName || order.deliveryPartnerId || liveCoordinates) && (
            <div className="bg-white rounded-xl p-4 border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">Assigned Rider</p>
                  <p className="text-sm font-bold text-gray-900">
                    {order.deliveryPartnerName || "Delivery partner assigned"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {liveCoordinates
                      ? `Live GPS: ${Number(liveCoordinates.lat).toFixed(5)}, ${Number(liveCoordinates.lng).toFixed(5)}`
                      : "Waiting for live GPS signal"}
                  </p>
                </div>
              </div>

              {liveMapLink && (
                <a
                  href={liveMapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold shrink-0 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Track Live Rider
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}

          {/* Order Items & Financial Breakdown */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-red-600" />
              Items &amp; Settlement Breakdown
            </h4>
            <div className="bg-white rounded-xl border border-gray-200/80 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-2.5 text-left font-semibold text-gray-600">Item</th>
                      <th className="px-4 py-2.5 text-center font-semibold text-gray-600">Qty</th>
                      <th className="px-4 py-2.5 text-right font-semibold text-gray-600">Price</th>
                      <th className="px-4 py-2.5 text-right font-semibold text-gray-600">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {order.items?.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50">
                        <td className="px-4 py-2.5 font-medium text-gray-900">
                          {item.dish?.name || item.name || "Item"}
                        </td>
                        <td className="px-4 py-2.5 text-center text-gray-600">{item.quantity}</td>
                        <td className="px-4 py-2.5 text-right text-gray-600">
                          {formatMoney(item.price)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-gray-900">
                          {formatMoney(Number(item.price || 0) * Number(item.quantity || 1))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50/80 border-t border-gray-200 text-xs sm:text-sm">
                    <tr>
                      <td colSpan="3" className="px-4 py-2 text-right text-gray-600">
                        Subtotal:
                      </td>
                      <td className="px-4 py-2 text-right font-medium text-gray-900">
                        {formatMoney(order.subtotal)}
                      </td>
                    </tr>
                    {Number(order.discount || 0) > 0 && (
                      <tr>
                        <td colSpan="3" className="px-4 py-2 text-right text-emerald-700">
                          Discount {order.discountFundedBy ? `(${order.discountFundedBy}-funded)` : ""}:
                        </td>
                        <td className="px-4 py-2 text-right text-emerald-700 font-medium">
                          -{formatMoney(order.discount)}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td colSpan="3" className="px-4 py-2 text-right text-amber-700">
                        Platform Commission (2%):
                      </td>
                      <td className="px-4 py-2 text-right text-amber-700 font-medium">
                        -{formatMoney(order.platformCommission ?? Number(order.subtotal || 0) * 0.02)}
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/60 border-y border-emerald-200">
                      <td colSpan="3" className="px-4 py-2.5 text-right font-semibold text-emerald-900">
                        Net Restaurant Earning (98%):
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-emerald-700">
                        {formatMoney(
                          order.restaurantEarning ??
                            Number(order.subtotal || 0) * 0.98 -
                              Number(order.restaurantFundedDiscount || 0)
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan="3" className="px-4 py-2 text-right text-gray-500 text-xs">
                        Delivery Fee (Customer Paid):
                      </td>
                      <td className="px-4 py-2 text-right text-gray-500 text-xs">
                        {formatMoney(order.deliveryFee)}
                      </td>
                    </tr>
                    <tr className="border-t border-gray-200">
                      <td colSpan="3" className="px-4 py-2.5 text-right font-bold text-gray-900">
                        Total Customer Bill:
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-red-600 text-base">
                        {formatMoney(order.totalAmount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* Special Instructions */}
          {order.specialInstructions && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="text-xs sm:text-sm text-amber-900">
                <span className="font-semibold">Special Instructions: </span>
                <span className="italic">&quot;{order.specialInstructions}&quot;</span>
              </div>
            </div>
          )}

          {/* Action Controls */}
          {statusLower !== "delivered" && statusLower !== "cancelled" && (
            <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-gray-200">
              {statusLower === "pending" && (
                <>
                  <button
                    onClick={() => handleStatusUpdate("confirmed")}
                    disabled={updating}
                    className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 inline-flex items-center gap-2 shadow-xs"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Accept &amp; Confirm Order
                  </button>
                  <button
                    onClick={() => setShowCancelConfirm(true)}
                    disabled={updating}
                    className="px-4 py-2.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 inline-flex items-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject / Cancel
                  </button>
                </>
              )}

              {statusLower === "confirmed" && (
                <button
                  onClick={() => handleStatusUpdate("preparing")}
                  disabled={updating}
                  className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 inline-flex items-center gap-2 shadow-xs"
                >
                  <Utensils className="w-4 h-4" />
                  Start Preparing
                </button>
              )}

              {statusLower === "preparing" && (
                <button
                  onClick={() => handleStatusUpdate("ready")}
                  disabled={updating}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 inline-flex items-center gap-2 shadow-xs"
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark Ready for Pickup
                </button>
              )}

              {statusLower === "ready" && (
                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <select
                    value={selectedPartnerId}
                    onChange={(event) => setSelectedPartnerId(event.target.value)}
                    disabled={updating}
                    className="flex-1 sm:flex-initial min-w-[200px] px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs sm:text-sm font-medium text-gray-800 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:opacity-50"
                  >
                    <option value="">Select delivery partner</option>
                    {deliveryPartners.map((partner) => (
                      <option key={partner.id} value={partner.id}>
                        {partner.name}
                        {partner.isAvailable ? " (Available)" : " (Busy)"}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      handleStatusUpdate("on the way", {
                        deliveryPartnerId: selectedPartnerId,
                      })
                    }
                    disabled={updating || !selectedPartnerId}
                    className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 inline-flex items-center gap-2 shadow-xs"
                  >
                    <Truck className="w-4 h-4" />
                    Assign Delivery
                  </button>
                </div>
              )}

              {statusLower === "on the way" && (
                <button
                  onClick={() => handleStatusUpdate("delivered")}
                  disabled={updating}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 inline-flex items-center gap-2 shadow-xs"
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark Delivered
                </button>
              )}
            </div>
          )}

          {/* Cancel Confirmation Modal */}
          {showCancelConfirm && (
            <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 animate-page-in">
                <div className="w-11 h-11 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mb-4 mx-auto">
                  <AlertCircle className="text-red-600 w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1.5 text-center">
                  Cancel Order #{order.orderNumber || order.id}?
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 text-center mb-6">
                  This action cannot be undone and the customer will be notified immediately.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCancelConfirm(false)}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-700 hover:bg-gray-50 font-semibold transition-colors"
                  >
                    Keep Order
                  </button>
                  <button
                    onClick={() => {
                      handleStatusUpdate("cancelled");
                      setShowCancelConfirm(false);
                    }}
                    className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition-colors"
                  >
                    Yes, Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Orders = () => {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [restaurantData, setRestaurantData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioRef = useRef(null);
  const previousOrdersRef = useRef([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    preparing: 0,
    ready: 0,
    onTheWay: 0,
    delivered: 0,
    cancelled: 0,
  });
  const [dateRange, setDateRange] = useState("today");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      audioRef.current = new Audio("/sounds/notification.mp3");
      audioRef.current.preload = "auto";
      audioRef.current.volume = 0.7;

      const savedSoundPreference = localStorage.getItem("soundEnabled");
      if (savedSoundPreference !== null) {
        setSoundEnabled(savedSoundPreference === "true");
      }

      return () => {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
      };
    }
  }, []);

  const playNotificationSound = useCallback(() => {
    if (soundEnabled && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((err) => console.log("Audio play failed:", err));
    }
  }, [soundEnabled]);

  const checkForNewOrders = useCallback(
    (newOrders, oldOrders) => {
      if (!oldOrders.length) return;
      const oldOrderIds = new Set(oldOrders.map((order) => order.id));
      const newOrderIds = newOrders
        .filter((order) => !oldOrderIds.has(order.id))
        .map((order) => order.id);

      if (newOrderIds.length > 0) {
        playNotificationSound();

        if ("Notification" in window && Notification.permission === "granted") {
          newOrderIds.forEach((orderId) => {
            const newOrder = newOrders.find((o) => o.id === orderId);
            if (newOrder) {
              new Notification("New Order Received", {
                body: `Order #${newOrder.orderNumber} from ${
                  newOrder.customerDetails?.name || newOrder.customer || "Customer"
                } - ${formatMoney(newOrder.totalAmount)}`,
                icon: "/restaurant-icon.png",
                tag: `order-${orderId}`,
              });
            }
          });
        } else if ("Notification" in window && Notification.permission !== "denied") {
          Notification.requestPermission();
        }

        setSuccessMessage(
          `${newOrderIds.length} new order${newOrderIds.length > 1 ? "s" : ""} received.`
        );
        setTimeout(() => setSuccessMessage(""), 5000);
      }
    },
    [playNotificationSound]
  );

  const fetchDeliveryPartners = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch(`${API_URL}/delivery-partner/available`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) return;
      const data = await response.json();
      setDeliveryPartners(data.partners || []);
    } catch (err) {
      console.warn("Delivery partners unavailable:", err?.message || err);
    }
  }, []);

  const fetchOrders = useCallback(
    async (showRefresh = false, page = 1, silent = false) => {
      if (showRefresh) setIsRefreshing(true);
      else if (!silent) setIsLoading(true);

      setError("");

      try {
        const token = localStorage.getItem("token") || sessionStorage.getItem("token");
        let restaurant = JSON.parse(
          localStorage.getItem("restaurant") || sessionStorage.getItem("restaurant") || "null"
        );

        if (!token) {
          router.push("/Login");
          return;
        }

        if (!restaurant?.id) {
          const restRes = await fetch(`${API_URL}/restaurants/my-restaurant`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (restRes.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("restaurant");
            router.push("/Login");
            return;
          }
          const restData = await restRes.json().catch(() => ({}));
          restaurant = restData.restaurant || restData.data || restData;
          if (restaurant?.id) {
            localStorage.setItem("restaurant", JSON.stringify(restaurant));
            setRestaurantData(restaurant);
          }
        }

        if (!restaurant?.id) {
          if (!silent) {
            setError("Restaurant profile not found. Please complete your store setup.");
          }
          return;
        }

        const params = new URLSearchParams({
          page: page.toString(),
          limit: pagination.limit.toString(),
          dateRange,
          ...(filter !== "all" && { status: filter }),
          ...(searchTerm && { search: searchTerm }),
        });

        const response = await fetch(
          `${API_URL}/orders/restaurant/${restaurant.id}?${params}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("restaurant");
            router.push("/Login");
            return;
          }
          const errData = await response.json().catch(() => ({}));
          if (!silent) {
            setError(errData.message || `Unable to load orders (HTTP ${response.status}).`);
          }
          return;
        }

        const data = await response.json();
        const formattedOrders = data.orders || [];

        if (!silent && previousOrdersRef.current.length > 0) {
          checkForNewOrders(formattedOrders, previousOrdersRef.current);
        }

        previousOrdersRef.current = formattedOrders;
        setOrders(formattedOrders);

        setStats({
          total: data.totalOrders || formattedOrders.length,
          pending:
            data.stats?.pending ||
            formattedOrders.filter((o) => o.status === "pending").length,
          confirmed:
            data.stats?.confirmed ||
            formattedOrders.filter((o) => o.status === "confirmed").length,
          preparing:
            data.stats?.preparing ||
            formattedOrders.filter((o) => o.status === "preparing").length,
          ready:
            data.stats?.ready ||
            formattedOrders.filter((o) => o.status === "ready").length,
          onTheWay:
            data.stats?.onTheWay ||
            formattedOrders.filter((o) => o.status === "on the way").length,
          delivered:
            data.stats?.delivered ||
            formattedOrders.filter((o) => o.status === "delivered").length,
          cancelled:
            data.stats?.cancelled ||
            formattedOrders.filter((o) => o.status === "cancelled").length,
        });

        setPagination({
          page: data.currentPage || 1,
          limit: data.limit || 20,
          total: data.totalOrders || 0,
          totalPages: data.totalPages || 1,
        });
      } catch (err) {
        console.warn("Orders fetch network error:", err?.message || err);
        if (!silent) {
          setError("Cannot reach the Ruchi Bazaar server. Please check that the backend is running and retry.");
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [router, filter, searchTerm, dateRange, pagination.limit, checkForNewOrders]
  );

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("token");
      const user = localStorage.getItem("user");
      const restaurant = localStorage.getItem("restaurant");

      if (!token || !user) {
        router.push("/Login");
        return false;
      }

      try {
        const userData = JSON.parse(user);
        if (userData.role !== "partner") {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          localStorage.removeItem("restaurant");
          router.push("/Login");
          return false;
        }
        if (restaurant) setRestaurantData(JSON.parse(restaurant));
        return true;
      } catch (err) {
        console.error("Auth check error:", err);
        router.push("/Login");
        return false;
      }
    };

    if (checkAuth()) {
      fetchOrders();
      fetchDeliveryPartners();
      const intervalId = setInterval(() => {
        fetchOrders(false, pagination.page, true);
      }, 10000);

      return () => clearInterval(intervalId);
    }
  }, [router, fetchOrders, fetchDeliveryPartners, pagination.page]);

  useEffect(() => {
    if (!restaurantData?.id) return undefined;

    let socket;
    let cancelled = false;

    const mergeLiveLocation = (payload) => {
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          Number(order.id) === Number(payload.orderId)
            ? {
                ...order,
                deliveryLat: payload.deliveryLat,
                deliveryLng: payload.deliveryLng,
                deliveryStatus: payload.deliveryStatus || order.deliveryStatus,
              }
            : order
        )
      );
    };

    ensureSocketIo()
      .then((io) => {
        if (cancelled || !io) return;
        socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
        socket.emit("joinRestaurantRoom", restaurantData.id);
        socket.on("deliveryLocationUpdated", mergeLiveLocation);
        socket.on("deliveryAssigned", () => fetchOrders(false, pagination.page, true));
        socket.on("orderStatusUpdated", () => fetchOrders(false, pagination.page, true));
        socket.on("newOrder", () => fetchOrders(false, pagination.page, true));
        socket.on("adminNewOrder", () => fetchOrders(false, pagination.page, true));
      })
      .catch((err) => console.error("Live tracking socket error:", err));

    const handleWindowOrderReceived = () => {
      fetchOrders(false, pagination.page, true);
    };
    window.addEventListener("ruchi-order-received", handleWindowOrderReceived);

    return () => {
      cancelled = true;
      if (socket) socket.disconnect();
      window.removeEventListener("ruchi-order-received", handleWindowOrderReceived);
    };
  }, [restaurantData?.id, fetchOrders, pagination.page]);

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    localStorage.setItem("soundEnabled", String(newState));

    if (newState) {
      playNotificationSound();
      setSuccessMessage("Order sound notifications enabled.");
    } else {
      setSuccessMessage("Order sound notifications muted.");
    }
    setTimeout(() => setSuccessMessage(""), 2500);
  };

  const updateOrderStatus = async (orderId, newStatus, options = {}) => {
    try {
      const token = localStorage.getItem("token");
      const selectedPartner = deliveryPartners.find(
        (partner) => String(partner.id) === String(options.deliveryPartnerId)
      );

      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
          ...(options.deliveryPartnerId && {
            deliveryPartnerId: options.deliveryPartnerId,
          }),
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Failed to update order status");
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: newStatus,
                ...(options.deliveryPartnerId && {
                  deliveryPartnerId: options.deliveryPartnerId,
                  deliveryPartnerName: selectedPartner?.name || "",
                }),
              }
            : order
        )
      );

      setStats((prev) => {
        const updated = { ...prev };
        const oldOrder = orders.find((o) => o.id === orderId);
        if (oldOrder) {
          const oldStatusKey = getStatusKey(oldOrder.status);
          if (updated[oldStatusKey] > 0) updated[oldStatusKey] -= 1;
        }
        const newStatusKey = getStatusKey(newStatus);
        updated[newStatusKey] = (updated[newStatusKey] || 0) + 1;
        return updated;
      });

      setSuccessMessage(
        selectedPartner
          ? `Order #${orderId} assigned to ${selectedPartner.name}.`
          : `Order #${orderId} updated to ${newStatus}.`
      );
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      console.error("Error updating order status:", err);
      setError(err.message || "Failed to update order status");
      setTimeout(() => setError(""), 3500);
    }
  };

  const handleExport = () => {
    const headers = ["Order ID", "Order Number", "Customer", "Phone", "Status", "Total Amount", "Created At"];
    const rows = filteredOrders.map((o) => [
      o.id,
      o.orderNumber || `ORD-${o.id}`,
      `"${(o.customerDetails?.name || o.customer || "").replace(/"/g, '""')}"`,
      o.customerDetails?.phone || o.phone || "",
      o.status,
      Number(o.totalAmount || 0).toFixed(2),
      o.createdAt ? new Date(o.createdAt).toISOString() : "",
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ruchi-orders-${dateRange}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredOrders = orders
    .filter((order) => {
      if (filter === "all") return true;
      return order.status?.toLowerCase() === filter.toLowerCase();
    })
    .filter((order) => {
      if (!searchTerm) return true;
      const lowerSearch = searchTerm.toLowerCase();
      return (
        order.customerDetails?.name?.toLowerCase().includes(lowerSearch) ||
        order.customerDetails?.phone?.includes(searchTerm) ||
        order.orderNumber?.toLowerCase().includes(lowerSearch) ||
        order.id?.toString().includes(searchTerm)
      );
    });

  const statusTabs = [
    { value: "all", label: "All", count: stats.total },
    { value: "pending", label: "Pending", count: stats.pending },
    { value: "confirmed", label: "Confirmed", count: stats.confirmed },
    { value: "preparing", label: "Preparing", count: stats.preparing },
    { value: "ready", label: "Ready", count: stats.ready },
    { value: "on the way", label: "On the Way", count: stats.onTheWay },
    { value: "delivered", label: "Delivered", count: stats.delivered },
    { value: "cancelled", label: "Cancelled", count: stats.cancelled },
  ];

  return (
    <PartnerShell
      title="Orders Management"
      subtitle={
        restaurantData?.name
          ? `Live order queue for ${restaurantData.name}`
          : "Track, accept, and fulfill incoming customer orders"
      }
    >
      <PageHeader
        title="Orders"
        description="Real-time kitchen queue, rider assignment, and customer delivery tracking."
        breadcrumbs={[{ label: "Orders" }]}
        actions={
          <>
            <button
              onClick={toggleSound}
              className={`px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                soundEnabled
                  ? "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
              title={soundEnabled ? "Mute order alerts" : "Enable order alerts"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{soundEnabled ? "Sound On" : "Muted"}</span>
            </button>

            <button
              onClick={() => fetchOrders(true, pagination.page)}
              disabled={isRefreshing}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-700 inline-flex items-center gap-1.5 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={handleExport}
              className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </>
        }
      />

      <FeedbackBanner type="success" message={successMessage} onDismiss={() => setSuccessMessage("")} />
      <FeedbackBanner
        type="error"
        message={error}
        onRetry={() => fetchOrders(true, pagination.page)}
        onDismiss={() => setError("")}
      />

      {/* KPI Summary */}
      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KpiCard
            label="Total Orders"
            value={stats.total}
            subtext={`Range: ${dateRange}`}
            icon={Package}
            tone="neutral"
          />
          <KpiCard
            label="Pending"
            value={stats.pending}
            subtext="Awaiting acceptance"
            icon={Clock}
            tone="blue"
          />
          <KpiCard
            label="Preparing"
            value={stats.preparing}
            subtext="Active in kitchen"
            icon={ChefHat}
            tone="amber"
          />
          <KpiCard
            label="Delivered"
            value={stats.delivered}
            subtext="Completed orders"
            icon={CheckCircle}
            tone="emerald"
          />
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by order ID, customer name, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="flex-1 sm:flex-initial px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 focus:bg-white focus:border-red-500 outline-none"
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>

            <button
              onClick={() => setShowMobileFilters(true)}
              className="md:hidden px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 text-sm font-medium inline-flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        {/* Desktop Status Pills */}
        <div className="hidden md:flex items-center gap-1.5 flex-wrap pt-1">
          {statusTabs.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
                  active
                    ? "bg-red-600 text-white shadow-xs"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200/80 hover:text-gray-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-white text-gray-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">
            Showing {filteredOrders.length} order{filteredOrders.length === 1 ? "" : "s"}
          </h2>
          {(filter !== "all" || searchTerm) && (
            <button
              onClick={() => {
                setFilter("all");
                setSearchTerm("");
              }}
              className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {isLoading ? (
          <SkeletonGrid count={3} cols="grid-cols-1" />
        ) : filteredOrders.length > 0 ? (
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                isExpanded={expandedOrder === order.id}
                onToggleDetails={() =>
                  setExpandedOrder(expandedOrder === order.id ? null : order.id)
                }
                onUpdateStatus={updateOrderStatus}
                deliveryPartners={deliveryPartners}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Package}
            title="No orders found"
            description={
              searchTerm
                ? `No orders matched "${searchTerm}". Try searching another customer name or order number.`
                : `There are no ${filter === "all" ? "" : `${filter} `}orders in the selected date range.`
            }
            action={
              (filter !== "all" || searchTerm) && (
                <button
                  onClick={() => {
                    setFilter("all");
                    setSearchTerm("");
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-semibold hover:bg-red-700 transition-colors"
                >
                  Reset Filters
                </button>
              )
            }
          />
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => fetchOrders(false, pagination.page - 1)}
            disabled={pagination.page === 1}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs sm:text-sm font-semibold">
            {pagination.page} / {pagination.totalPages}
          </span>
          <button
            onClick={() => fetchOrders(false, pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Mobile Filter Drawer */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs"
            onClick={() => setShowMobileFilters(false)}
          />
          <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 shadow-2xl max-h-[80vh] overflow-y-auto animate-page-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Filter Orders</h3>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {statusTabs.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => {
                    setFilter(tab.value);
                    setShowMobileFilters(false);
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors ${
                    filter === tab.value
                      ? "bg-red-600 text-white"
                      : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="text-xs opacity-80">{tab.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </PartnerShell>
  );
};

export default Orders;
