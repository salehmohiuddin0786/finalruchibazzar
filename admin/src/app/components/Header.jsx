"use client";

import {
  Bell,
  ChevronDown,
  LogOut,
  Settings,
  User,
  Store,
  Menu,
  ShieldCheck,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const Header = ({ title, subtitle, onMenuClick, sidebarOpen, actions }) => {
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);
  const [restaurantName, setRestaurantName] = useState("");
  const [userName, setUserName] = useState("");
  const [userInitial, setUserInitial] = useState("P");
  const [unreadOrders, setUnreadOrders] = useState(0);

  useEffect(() => {
    const handleOrderEvent = () => {
      setUnreadOrders((prev) => prev + 1);
    };
    window.addEventListener("ruchi-order-received", handleOrderEvent);
    return () => window.removeEventListener("ruchi-order-received", handleOrderEvent);
  }, []);

  useEffect(() => {
    const loadUserData = () => {
      try {
        const restaurantData =
          localStorage.getItem("restaurant") || sessionStorage.getItem("restaurant");
        const userData =
          localStorage.getItem("user") || sessionStorage.getItem("user");
        const token =
          localStorage.getItem("token") || sessionStorage.getItem("token");

        if (!token || !userData) {
          router.push("/Login");
          return;
        }

        if (restaurantData) {
          const restaurant = JSON.parse(restaurantData);
          setRestaurantName(restaurant.name || "Restaurant");
        }

        const user = JSON.parse(userData);
        setUserName(user.name || "Partner");
        setUserInitial(user.name?.charAt(0).toUpperCase() || "P");
      } catch (error) {
        console.error("Error loading user data:", error);
      }
    };

    loadUserData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("restaurant");
    localStorage.removeItem("partnerToken");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("restaurant");
    router.push("/Login");
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-gray-200/80 sticky top-0 z-30 shrink-0">
      <div className="h-16 px-3 sm:px-5 md:px-6 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Hamburger + Page Context */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          {onMenuClick && (
            <button
              onClick={onMenuClick}
              className="lg:hidden shrink-0 p-2 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
              aria-label="Open navigation menu"
              aria-expanded={Boolean(sidebarOpen)}
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <Store className="w-4 h-4 text-red-600 shrink-0 hidden sm:block" />
              <span className="text-sm sm:text-base font-bold text-gray-900 truncate">
                {title || restaurantName || "Partner Dashboard"}
              </span>
            </div>
            {subtitle && (
              <p className="text-xs text-gray-500 hidden sm:block truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right: Actions + Notifications + Profile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {actions && <div className="hidden md:flex items-center gap-2">{actions}</div>}

          <button
            onClick={() => {
              setUnreadOrders(0);
              router.push("/Orders");
            }}
            className="relative p-2 rounded-xl border border-gray-200/80 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900 transition-colors"
            title="Live Orders & Notifications"
            aria-label="Live Orders & Notifications"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            {unreadOrders > 0 ? (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                {unreadOrders}
              </span>
            ) : (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>

          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 p-1 sm:px-2 sm:py-1.5 rounded-xl border border-gray-200/80 bg-white hover:bg-gray-50 transition-colors"
              aria-expanded={showDropdown}
              aria-haspopup="menu"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-red-600 rounded-lg flex items-center justify-center text-white text-xs sm:text-sm font-bold shrink-0">
                {userInitial}
              </div>

              <div className="hidden md:block text-left max-w-[120px]">
                <p className="text-xs font-semibold text-gray-800 truncate leading-tight">
                  {userName || "Partner"}
                </p>
                <p className="text-[11px] text-gray-500 truncate leading-tight">
                  {restaurantName || "Owner"}
                </p>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-gray-400 hidden md:block transition-transform duration-150 ${
                  showDropdown ? "rotate-180" : ""
                }`}
              />
            </button>

            {showDropdown && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowDropdown(false)}
                />

                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-200 py-1.5 z-50 animate-page-in"
                >
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {userName || "Partner"}
                    </p>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {restaurantName || "Restaurant Partner"}
                    </p>
                  </div>

                  <button
                    role="menuitem"
                    onClick={() => {
                      setShowDropdown(false);
                      router.push("/Profile");
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                  >
                    <User className="w-4 h-4 text-gray-400" />
                    Profile Settings
                  </button>

                  <button
                    role="menuitem"
                    onClick={() => {
                      setShowDropdown(false);
                      router.push("/Profile");
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-gray-400" />
                    Restaurant Settings
                  </button>

                  <button
                    role="menuitem"
                    onClick={() => {
                      setShowDropdown(false);
                      router.push("/Policies");
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-gray-400" />
                    Policies &amp; Terms
                  </button>

                  <div className="border-t border-gray-100 my-1" />

                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
