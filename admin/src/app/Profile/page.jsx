"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Globe,
  Star,
  Edit2,
  Camera,
  Save,
  Shield,
  X,
  LogOut,
  Truck,
  Timer,
  FileText,
  ExternalLink,
  Upload,
} from "lucide-react";
import {
  PartnerShell,
  PageHeader,
  KpiCard,
  StatusBadge,
  FeedbackBanner,
  SkeletonGrid,
} from "../components/PartnerUI";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000").replace(/\/api\/?$/, "");

const getMediaUrl = (path) => {
  if (!path) return "";
  const value = String(path).trim();
  if (!value) return "";
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  if (value.startsWith("/")) return `${API_URL}${value}`;
  return `${API_URL}/uploads/${value}`;
};

const defaultProfile = {
  restaurantName: "",
  ownerName: "",
  phone: "",
  email: "",
  address: "",
  openingTime: "10:00",
  closingTime: "22:00",
  website: "",
  description: "",
  cuisineType: "",
  deliveryRadius: "5",
  avgPreparationTime: "25-30",
  restaurantSince: "",
  rating: 0,
  totalReviews: 0,
};

const documentFields = [
  { key: "fssaiDocument", label: "FSSAI Document" },
  { key: "gstDocument", label: "GST Certificate" },
  { key: "panCard", label: "PAN Card" },
  { key: "registrationCertificate", label: "Registration Certificate" },
  { key: "cancelledCheque", label: "Cancelled Cheque" },
  { key: "menuPdf", label: "Menu PDF" },
];

export default function Profile() {
  const router = useRouter();

  const [profileData, setProfileData] = useState(defaultProfile);
  const [profileImage, setProfileImage] = useState("");
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState("");
  const [restaurantRecord, setRestaurantRecord] = useState({});
  const [documentFiles, setDocumentFiles] = useState({});
  const [previewDocument, setPreviewDocument] = useState(null);

  const tabs = [
    { id: "profile", label: "Owner & Contact", icon: User },
    { id: "settings", label: "Restaurant Details", icon: Building2 },
    { id: "documents", label: "KYC Documents", icon: FileText },
    { id: "security", label: "Account Security", icon: Shield },
  ];

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        const userData = localStorage.getItem("user");
        const restaurantData = localStorage.getItem("restaurant");

        if (!token || !userData) {
          router.push("/Login");
          return;
        }

        const user = JSON.parse(userData);
        let restaurant = restaurantData ? JSON.parse(restaurantData) : {};

        try {
          const response = await fetch(`${API_URL}/api/restaurants/my-restaurant`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await response.json().catch(() => ({}));
          if (response.ok) {
            restaurant = data.restaurant || data.data || data || restaurant;
            localStorage.setItem("restaurant", JSON.stringify(restaurant));
          }
        } catch {
          // Keep locally cached restaurant if refresh fails
        }

        setRestaurantRecord(restaurant);
        setProfileData({
          restaurantName: restaurant.name || restaurant.restaurantName || "",
          ownerName: restaurant.ownerName || user.name || "",
          phone: restaurant.restaurantPhone || restaurant.ownerPhone || user.phone || "",
          email: restaurant.restaurantEmail || restaurant.ownerEmail || user.email || "",
          address: restaurant.address || "",
          openingTime: restaurant.openingTime || "10:00",
          closingTime: restaurant.closingTime || "22:00",
          website: restaurant.website || "",
          description: restaurant.aboutRestaurant || restaurant.description || "",
          cuisineType: Array.isArray(restaurant.cuisines)
            ? restaurant.cuisines.join(", ")
            : Array.isArray(restaurant.cuisineType)
            ? restaurant.cuisineType.join(", ")
            : restaurant.cuisineType || "",
          deliveryRadius: restaurant.deliveryRadius || "5",
          avgPreparationTime: restaurant.avgPreparationTime || restaurant.preparationTime || "25-30",
          restaurantSince: restaurant.restaurantSince || "",
          rating: Number(restaurant.rating || 0),
          totalReviews: Number(restaurant.totalReviews || 0),
        });

        setProfileImage(
          getMediaUrl(restaurant.coverImage || restaurant.logo || restaurant.image || "")
        );
      } catch (err) {
        console.error(err);
        setError("Failed to load profile data.");
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [router]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setProfileImage(reader.result);
    reader.readAsDataURL(file);
    setProfileImageFile(file);
  };

  const handleDocumentChange = (key, file) => {
    if (!file) return;
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];
    if (!allowedTypes.includes(file.type)) {
      setError("Please upload PDF, JPG, PNG, or WEBP files only.");
      return;
    }
    setDocumentFiles((prev) => ({ ...prev, [key]: file }));
  };

  const handleSaveProfile = async () => {
    setError("");
    setSaveSuccess(false);
    setIsSaving(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/Login");
        return;
      }

      const payload = new FormData();
      payload.append("name", profileData.restaurantName);
      payload.append("restaurantName", profileData.restaurantName);
      payload.append("ownerName", profileData.ownerName);
      payload.append("phone", profileData.phone);
      payload.append("email", profileData.email);
      payload.append("address", profileData.address);
      payload.append("openingTime", profileData.openingTime);
      payload.append("closingTime", profileData.closingTime);
      payload.append("website", profileData.website);
      payload.append("description", profileData.description);
      payload.append("cuisineType", profileData.cuisineType);
      payload.append("deliveryRadius", profileData.deliveryRadius);
      payload.append("avgPreparationTime", profileData.avgPreparationTime);
      payload.append("restaurantSince", profileData.restaurantSince);

      if (profileImageFile) {
        payload.append("logo", profileImageFile);
      }

      Object.entries(documentFiles).forEach(([key, file]) => {
        if (file) payload.append(key, file);
      });

      const response = await fetch(`${API_URL}/api/restaurants/profile`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Failed to save profile.");
      }

      const updatedRestaurant = data.restaurant || {};
      localStorage.setItem("restaurant", JSON.stringify(updatedRestaurant));
      setRestaurantRecord(updatedRestaurant);
      setProfileImage(
        getMediaUrl(
          updatedRestaurant.coverImage || updatedRestaurant.logo || updatedRestaurant.image || ""
        )
      );
      setProfileImageFile(null);
      setDocumentFiles({});

      const oldUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...oldUser,
          name: profileData.ownerName,
          email: profileData.email,
          phone: profileData.phone,
        })
      );

      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      console.error(err);
      setError(err.message || "Network error. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("restaurant");
    localStorage.removeItem("partnerToken");
    sessionStorage.clear();
    router.push("/Login");
  };

  const inputClass =
    "w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-100 outline-none disabled:bg-gray-100 disabled:text-gray-600 transition-all";

  return (
    <PartnerShell
      title="Store Profile & Settings"
      subtitle="Manage restaurant information, operating hours, and compliance documents"
    >
      <PageHeader
        title="Store Profile"
        description="Update your storefront branding, contact details, and KYC certificates."
        breadcrumbs={[{ label: "Store Profile" }]}
        actions={
          isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? "Saving..." : "Save Changes"}</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs"
            >
              <Edit2 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          )
        }
      />

      <FeedbackBanner
        type="success"
        message={saveSuccess ? "Profile and restaurant settings saved successfully." : ""}
        onDismiss={() => setSaveSuccess(false)}
      />
      <FeedbackBanner type="error" message={error} onDismiss={() => setError("")} />

      {/* Store Identity Card */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
            {profileImage ? (
              <img
                src={profileImage}
                alt={profileData.restaurantName || "Store Logo"}
                className="w-full h-full object-cover"
              />
            ) : (
              <Building2 className="w-8 h-8 text-gray-400" />
            )}

            {isEditing && (
              <label className="absolute inset-0 bg-black/50 flex items-center justify-center text-white cursor-pointer hover:bg-black/60 transition-colors">
                <Camera className="w-5 h-5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                {profileData.restaurantName || "Your Restaurant"}
              </h2>
              <StatusBadge
                status={restaurantRecord?.isApproved ? "active" : "pending"}
                label={restaurantRecord?.isApproved ? "Verified Partner" : "Pending Review"}
              />
            </div>
            <p className="text-xs sm:text-sm text-gray-500 mt-1 truncate">
              {profileData.cuisineType || "Multi-cuisine"} • {profileData.address || "Address not set"}
            </p>
          </div>
        </div>
      </div>

      {/* Store Operational Snapshot */}
      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KpiCard
            label="Store Rating"
            value={Number(profileData.rating || 0).toFixed(1)}
            subtext={`${profileData.totalReviews} customer reviews`}
            icon={Star}
            tone="amber"
          />
          <KpiCard
            label="Delivery Radius"
            value={`${profileData.deliveryRadius || 5} km`}
            subtext="Serviceable area"
            icon={Truck}
            tone="blue"
          />
          <KpiCard
            label="Avg Prep Time"
            value={`${profileData.avgPreparationTime || "25-30"} min`}
            subtext="Kitchen SLA target"
            icon={Timer}
            tone="emerald"
          />
          <KpiCard
            label="Operating Hours"
            value={`${profileData.openingTime} - ${profileData.closingTime}`}
            subtext="Daily schedule"
            icon={Clock}
            tone="neutral"
          />
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-2 shadow-xs flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? "bg-red-600 text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs">
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Owner Full Name
              </label>
              <input
                name="ownerName"
                value={profileData.ownerName}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Contact Phone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="phone"
                  value={profileData.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Contact Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="email"
                  type="email"
                  value={profileData.email}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Website (Optional)
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="website"
                  value={profileData.website}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="https://"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Restaurant Name
              </label>
              <input
                name="restaurantName"
                value={profileData.restaurantName}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Cuisines
              </label>
              <input
                name="cuisineType"
                value={profileData.cuisineType}
                onChange={handleInputChange}
                disabled={!isEditing}
                placeholder="North Indian, Biryani, Chinese"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Opening Time
              </label>
              <input
                type="time"
                name="openingTime"
                value={profileData.openingTime}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Closing Time
              </label>
              <input
                type="time"
                name="closingTime"
                value={profileData.closingTime}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Delivery Radius (km)
              </label>
              <input
                name="deliveryRadius"
                type="number"
                value={profileData.deliveryRadius}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Average Prep Time (mins)
              </label>
              <input
                name="avgPreparationTime"
                value={profileData.avgPreparationTime}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={inputClass}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Full Restaurant Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <textarea
                  rows={2}
                  name="address"
                  value={profileData.address}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                About Restaurant
              </label>
              <textarea
                rows={3}
                name="description"
                value={profileData.description}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={inputClass}
              />
            </div>
          </div>
        )}

        {activeTab === "documents" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documentFields.map((field) => {
              const uploadedPath = restaurantRecord?.[field.key];
              const selectedFile = documentFiles[field.key];
              const href = selectedFile
                ? URL.createObjectURL(selectedFile)
                : getMediaUrl(uploadedPath);
              const hasDocument = Boolean(href);

              return (
                <div
                  key={field.key}
                  className="p-4 rounded-xl bg-gray-50 border border-gray-200/80 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {field.label}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {selectedFile
                        ? `Selected: ${selectedFile.name}`
                        : hasDocument
                        ? "Uploaded & on file"
                        : "Not uploaded yet"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {hasDocument && (
                      <button
                        type="button"
                        onClick={() => setPreviewDocument({ label: field.label, href })}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-red-600" />
                        View
                      </button>
                    )}

                    {isEditing && (
                      <label className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        Upload
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          onChange={(e) => handleDocumentChange(field.key, e.target.files?.[0])}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "security" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Session Management</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Sign out of your current partner session on this browser.
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Document Preview Modal */}
      {previewDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs"
            onClick={() => setPreviewDocument(null)}
          />
          <div className="relative bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-3xl overflow-hidden animate-page-in">
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-gray-900">
                {previewDocument.label}
              </h3>
              <button
                onClick={() => setPreviewDocument(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-gray-50 max-h-[75vh] overflow-auto flex justify-center">
              {previewDocument.href.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={previewDocument.href}
                  title={previewDocument.label}
                  className="w-full h-[65vh] rounded-xl border border-gray-200"
                />
              ) : (
                <img
                  src={previewDocument.href}
                  alt={previewDocument.label}
                  className="max-h-[65vh] rounded-xl object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </PartnerShell>
  );
}
