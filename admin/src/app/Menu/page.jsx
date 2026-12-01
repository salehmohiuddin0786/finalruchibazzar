"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  Plus,
  X,
  Search,
  Grid,
  List,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  UtensilsCrossed,
  Image as ImageIcon,
  AlertTriangle,
  Store,
  CheckCircle2,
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

const getDefaultFoodImage = (category = "", name = "") => {
  const text = `${category} ${name}`.toLowerCase();
  if (text.includes("biryani") || text.includes("dum") || text.includes("rice")) {
    return "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=80";
  }
  if (text.includes("pizza")) {
    return "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80";
  }
  if (text.includes("burger") || text.includes("sandwich")) {
    return "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80";
  }
  if (text.includes("chicken") || text.includes("mutton") || text.includes("curry") || text.includes("meat")) {
    return "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80";
  }
  if (text.includes("paneer") || text.includes("veg") || text.includes("dal")) {
    return "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80";
  }
  if (text.includes("dessert") || text.includes("sweet") || text.includes("cake") || text.includes("ice cream")) {
    return "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80";
  }
  if (text.includes("chinese") || text.includes("noodle") || text.includes("manchurian")) {
    return "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&auto=format&fit=crop&q=80";
  }
  return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80";
};

const getMediaUrl = (path, name = "", category = "") => {
  if (!path) return getDefaultFoodImage(category, name);
  const val = String(path).trim();
  if (!val) return getDefaultFoodImage(category, name);
  if (/^(https?:|data:|blob:)/i.test(val)) return val;
  if (val.startsWith("/uploads/")) return `${API}${val}`;
  if (val.startsWith("/")) return `${API}${val}`;
  return `${API}/uploads/${val}`;
};

const getToken = () =>
  typeof window !== "undefined"
    ? localStorage.getItem("token") || sessionStorage.getItem("token")
    : null;

const getStorage = () =>
  typeof window !== "undefined" && localStorage.getItem("token")
    ? localStorage
    : sessionStorage;

const DeleteModal = ({ isOpen, onClose, onConfirm, dishName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-md p-6 animate-page-in">
        <div className="w-11 h-11 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="text-red-600 w-5 h-5" />
        </div>
        <h2 className="text-lg font-bold text-gray-900 text-center">Delete Menu Item</h2>
        <p className="text-xs sm:text-sm text-gray-500 text-center mt-2 mb-6 break-words">
          Are you sure you want to permanently remove{" "}
          <span className="font-semibold text-gray-800">&quot;{dishName}&quot;</span> from your menu?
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
            className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete Item
          </button>
        </div>
      </div>
    </div>
  );
};

const DishFormModal = ({ type, onClose, onSubmit, restaurantId, dish }) => {
  const isEdit = type === "edit";

  const [formData, setFormData] = useState({
    name: dish?.name || "",
    price: dish?.price || "",
    description: dish?.description || "",
    isAvailable: dish?.isAvailable ?? true,
    image: null,
  });

  const [errors, setErrors] = useState({});
  const [imagePreview, setImagePreview] = useState(
    dish?.image ? getMediaUrl(dish.image, dish.name, dish.category) : null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: "Image size must be less than 5MB",
      }));
      return;
    }

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        image: "Please upload a valid image file",
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, image: file }));
    setImagePreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: null }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Dish name is required";
    if (!formData.price || Number(formData.price) <= 0)
      newErrors.price = "Valid price is required";
    if (!formData.description.trim())
      newErrors.description = "Description is required";
    if (!isEdit && !formData.image)
      newErrors.image = "Dish image is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    const submitData = new FormData();
    submitData.append("name", formData.name);
    submitData.append("price", formData.price);
    submitData.append("description", formData.description);
    submitData.append("isAvailable", String(formData.isAvailable));

    if (!isEdit) submitData.append("restaurantId", restaurantId);
    if (formData.image) submitData.append("image", formData.image);

    if (isEdit) {
      await onSubmit(dish.id, submitData);
    } else {
      await onSubmit(submitData);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs" onClick={onClose} />

      <div className="relative min-h-screen flex items-center justify-center p-3 sm:p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-xl max-h-[92vh] overflow-y-auto animate-page-in">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEdit ? "Edit Menu Item" : "Add New Menu Item"}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {isEdit ? "Update pricing, details, or availability" : "Publish a new dish to your live storefront"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Dish Name *
              </label>
              <input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Hyderabadi Chicken Dum Biryani"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none transition-all"
              />
              {errors.name && <p className="text-red-600 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="249"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none transition-all"
              />
              {errors.price && <p className="text-red-600 text-xs mt-1">{errors.price}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Description *
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe ingredients, portion size, and spice level..."
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none transition-all"
              />
              {errors.description && (
                <p className="text-red-600 text-xs mt-1">{errors.description}</p>
              )}
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 border border-gray-200">
              <div>
                <p className="text-sm font-semibold text-gray-900">Available for Ordering</p>
                <p className="text-xs text-gray-500">Customers can add this item to cart</p>
              </div>
              <input
                type="checkbox"
                checked={formData.isAvailable}
                onChange={(e) =>
                  setFormData({ ...formData, isAvailable: e.target.checked })
                }
                className="w-4 h-4 accent-red-600 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Dish Photo {!isEdit && "*"}
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-red-400 transition-colors bg-gray-50/50">
                {imagePreview ? (
                  <div className="space-y-3">
                    <img
                      src={imagePreview}
                      alt="Dish preview"
                      className="h-40 w-full object-cover rounded-xl mx-auto"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer">
                      <ImageIcon className="w-3.5 h-3.5 text-red-600" />
                      Change Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <label className="cursor-pointer block py-4">
                    <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-gray-700">
                      Click to upload dish image
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      PNG, JPG, WEBP up to 5MB
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              {errors.image && <p className="text-red-600 text-xs mt-1">{errors.image}</p>}
            </div>

            <div className="flex gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors shadow-xs"
              >
                {isSubmitting
                  ? "Saving..."
                  : isEdit
                  ? "Save Changes"
                  : "Add to Menu"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default function MenuPage() {
  const router = useRouter();

  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [restaurant, setRestaurant] = useState(null);
  const [pageError, setPageError] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("restaurant");
    localStorage.removeItem("partnerToken");
    sessionStorage.clear();
    router.push("/Login");
  };

  const fetchRestaurantDetails = async () => {
    const token = getToken();
    const response = await fetch(`${API}/api/restaurants/my-restaurant`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Restaurant not found");
    const restaurantData = data.restaurant || data.data || data;
    setRestaurant(restaurantData);
    getStorage().setItem("restaurant", JSON.stringify(restaurantData));
    return restaurantData;
  };

  const fetchDishes = async (restaurantId) => {
    const token = getToken();
    const response = await axios.get(`${API}/api/dishes/restaurant/${restaurantId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const result = response.data.data || response.data.dishes || response.data;
    setDishes(Array.isArray(result) ? result : []);
  };

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        setLoading(true);
        setPageError("");
        const token = getToken();
        const userData =
          localStorage.getItem("user") || sessionStorage.getItem("user");

        if (!token || !userData) {
          router.push("/Login");
          return;
        }

        const parsedUser = JSON.parse(userData);
        if (parsedUser.role !== "partner") {
          router.push("/Login");
          return;
        }

        if (!active) return;

        let restaurantData = null;
        const storedRestaurant =
          localStorage.getItem("restaurant") || sessionStorage.getItem("restaurant");
        if (storedRestaurant) {
          try {
            restaurantData = JSON.parse(storedRestaurant);
            setRestaurant(restaurantData);
          } catch {
            restaurantData = null;
          }
        }

        if (!restaurantData?.id) restaurantData = await fetchRestaurantDetails();
        if (restaurantData?.id) await fetchDishes(restaurantData.id);
      } catch (error) {
        console.error("Menu init error:", error);
        if (active) {
          setPageError(error.message || "Unable to load menu");
          setRestaurant(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    init();
    return () => {
      active = false;
    };
  }, [router]);

  const refreshDishes = async () => {
    if (!restaurant?.id) return;
    setRefreshing(true);
    try {
      await fetchDishes(restaurant.id);
    } finally {
      setRefreshing(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleAddDish = async (formData) => {
    try {
      const token = getToken();
      await axios.post(`${API}/api/dishes`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      await refreshDishes();
      setShowAddModal(false);
      showToast("Dish added to menu.");
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      setPageError(err.response?.data?.message || "Failed to add dish");
    }
  };

  const handleEditDish = async (id, formData) => {
    try {
      const token = getToken();
      await axios.put(`${API}/api/dishes/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      await refreshDishes();
      setShowEditModal(false);
      setSelectedDish(null);
      showToast("Dish updated successfully.");
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      setPageError(err.response?.data?.message || "Failed to update dish");
    }
  };

  const handleToggleAvailability = async (dish) => {
    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("name", dish.name);
      formData.append("price", dish.price);
      formData.append("description", dish.description || "");
      formData.append("isAvailable", String(!dish.isAvailable));

      await axios.put(`${API}/api/dishes/${dish.id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      await refreshDishes();
      showToast(
        `${dish.name} marked as ${!dish.isAvailable ? "Available" : "Unavailable"}.`
      );
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      setPageError(err.response?.data?.message || "Failed to update availability");
    }
  };

  const deleteDish = async (id) => {
    try {
      const token = getToken();
      await axios.delete(`${API}/api/dishes/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await refreshDishes();
      setShowDeleteModal(false);
      setSelectedDish(null);
      showToast("Dish deleted from menu.");
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      setPageError(err.response?.data?.message || "Failed to delete dish");
    }
  };

  const stats = {
    total: dishes.length,
    available: dishes.filter((d) => d.isAvailable).length,
    unavailable: dishes.filter((d) => !d.isAvailable).length,
  };

  const filteredDishes = dishes.filter((dish) => {
    const matchesSearch =
      dish.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dish.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAvailability =
      availabilityFilter === "all" ||
      (availabilityFilter === "available" && dish.isAvailable) ||
      (availabilityFilter === "unavailable" && !dish.isAvailable);

    return matchesSearch && matchesAvailability;
  });

  return (
    <PartnerShell
      title="Menu Management"
      subtitle={
        restaurant?.name
          ? `Manage dishes, pricing, and availability for ${restaurant.name}`
          : "Manage your restaurant menu"
      }
    >
      <PageHeader
        title="Menu & Dishes"
        description="Add items, update prices, and toggle live kitchen availability."
        breadcrumbs={[{ label: "Menu" }]}
        actions={
          <>
            <button
              onClick={refreshDishes}
              disabled={refreshing || !restaurant?.id}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-700 inline-flex items-center gap-1.5 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              disabled={!restaurant?.id}
              className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs disabled:opacity-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Dish</span>
            </button>
          </>
        }
      />

      <FeedbackBanner type="success" message={toastMessage} onDismiss={() => setToastMessage("")} />
      <FeedbackBanner
        type="error"
        message={pageError}
        onRetry={refreshDishes}
        onDismiss={() => setPageError("")}
      />

      {/* KPI Summary */}
      {loading ? (
        <SkeletonGrid count={3} cols="grid-cols-1 sm:grid-cols-3" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <KpiCard
            label="Total Dishes"
            value={stats.total}
            subtext="Listed on storefront"
            icon={UtensilsCrossed}
            tone="neutral"
          />
          <KpiCard
            label="Available"
            value={stats.available}
            subtext="Currently orderable"
            icon={CheckCircle2}
            tone="emerald"
          />
          <KpiCard
            label="Out of Stock"
            value={stats.unavailable}
            subtext="Hidden from checkout"
            icon={EyeOff}
            tone="red"
          />
        </div>
      )}

      {/* Search, Filter & View Mode Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search dishes by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium text-gray-800 focus:bg-white focus:border-red-500 outline-none"
          >
            <option value="all">All Items ({stats.total})</option>
            <option value="available">Available ({stats.available})</option>
            <option value="unavailable">Out of Stock ({stats.unavailable})</option>
          </select>

          <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "grid"
                  ? "bg-white text-red-600 shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
              aria-label="Grid view"
              title="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "list"
                  ? "bg-white text-red-600 shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
              aria-label="List view"
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Menu Content */}
      {loading ? (
        <SkeletonGrid count={6} cols="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" />
      ) : !restaurant?.id ? (
        <EmptyState
          icon={Store}
          title="Restaurant profile not linked"
          description="Please complete your restaurant registration or profile setup before adding dishes."
          action={
            <button
              onClick={() => router.push("/Profile")}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
            >
              Go to Store Profile
            </button>
          }
        />
      ) : filteredDishes.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No dishes found"
          description={
            searchTerm || availabilityFilter !== "all"
              ? "Try adjusting your search or availability filter."
              : "Your menu is currently empty. Add your first dish to start receiving orders."
          }
          action={
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add First Dish
            </button>
          }
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDishes.map((dish) => (
            <div
              key={dish.id}
              className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-md hover:border-gray-300/80 transition-all duration-200 flex flex-col"
            >
              <div className="relative h-44 bg-gray-100 overflow-hidden">
                <img
                  src={getMediaUrl(dish.image, dish.name, dish.category)}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    if (e.currentTarget.dataset.fallback !== "true") {
                      e.currentTarget.dataset.fallback = "true";
                      e.currentTarget.src = getDefaultFoodImage(dish.category, dish.name);
                    }
                  }}
                />
                <div className="absolute top-3 left-3">
                  <StatusBadge
                    status={dish.isAvailable ? "active" : "inactive"}
                    label={dish.isAvailable ? "Available" : "Sold Out"}
                  />
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-xs text-sm font-bold text-gray-900 shadow-xs">
                  ₹{Number(dish.price || 0).toFixed(0)}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900 truncate">
                    {dish.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                    {dish.description || "No description provided"}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => handleToggleAvailability(dish)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      dish.isAvailable
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {dish.isAvailable ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        In Stock
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Hidden
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setSelectedDish(dish);
                        setShowEditModal(true);
                      }}
                      className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                      aria-label={`Edit ${dish.name}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDish(dish);
                        setShowDeleteModal(true);
                      }}
                      className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                      aria-label={`Delete ${dish.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Dish</th>
                  <th className="px-4 py-3 text-left font-semibold">Price</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDishes.map((dish) => (
                  <tr key={dish.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <img
                          src={getMediaUrl(dish.image, dish.name, dish.category)}
                          alt={dish.name}
                          className="w-11 h-11 rounded-xl object-cover shrink-0 bg-gray-100"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">{dish.name}</p>
                          <p className="text-xs text-gray-500 truncate max-w-xs">
                            {dish.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-gray-900 whitespace-nowrap">
                      ₹{Number(dish.price || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button onClick={() => handleToggleAvailability(dish)}>
                        <StatusBadge
                          status={dish.isAvailable ? "active" : "inactive"}
                          label={dish.isAvailable ? "Available" : "Sold Out"}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedDish(dish);
                            setShowEditModal(true);
                          }}
                          className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                          aria-label={`Edit ${dish.name}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDish(dish);
                            setShowDeleteModal(true);
                          }}
                          className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                          aria-label={`Delete ${dish.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddModal && (
        <DishFormModal
          type="add"
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddDish}
          restaurantId={restaurant?.id}
        />
      )}

      {showEditModal && selectedDish && (
        <DishFormModal
          type="edit"
          onClose={() => {
            setShowEditModal(false);
            setSelectedDish(null);
          }}
          onSubmit={handleEditDish}
          restaurantId={restaurant?.id}
          dish={selectedDish}
        />
      )}

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedDish(null);
        }}
        onConfirm={() => deleteDish(selectedDish?.id)}
        dishName={selectedDish?.name || ""}
      />
    </PartnerShell>
  );
}
