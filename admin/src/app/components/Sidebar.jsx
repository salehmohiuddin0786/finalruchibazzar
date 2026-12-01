"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Wallet,
  Percent,
  Settings,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  X,
  Store,
  LogOut,
} from "lucide-react";

const Sidebar = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [restaurantName, setRestaurantName] = useState("");
  const [userName, setUserName] = useState("");
  const [userInitial, setUserInitial] = useState("P");

  useEffect(() => {
    const loadData = () => {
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
          setRestaurantName(restaurant.name || "");
        }

        if (userData) {
          const user = JSON.parse(userData);
          setUserName(user.name || "");
          setUserInitial(user.name?.charAt(0).toUpperCase() || "P");
        }
      } catch (error) {
        console.error("Error loading sidebar data:", error);
      }
    };

    loadData();
  }, [router]);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 1024);
      if (width >= 1024) {
        setIsCollapsed(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLinkClick = () => {
    if (isMobile && onClose) {
      onClose();
    }
  };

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

  const navItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/Orders", label: "Orders", icon: ShoppingBag },
    { path: "/Menu", label: "Menu", icon: UtensilsCrossed },
    { path: "/Earnings", label: "Earnings & Payouts", icon: Wallet },
    { path: "/Offers", label: "Offers & Promos", icon: Percent },
    { path: "/Profile", label: "Store Profile", icon: Settings },
    { path: "/Policies", label: "Policies & Terms", icon: ShieldCheck },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 bg-gray-900/40 z-40 backdrop-blur-xs transition-opacity duration-200 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Partner Navigation"
        className={`
          fixed lg:sticky top-0 left-0 h-screen bg-white z-50
          border-r border-gray-200/80 flex flex-col shrink-0
          transition-all duration-300 ease-in-out
          ${isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"}
          ${isCollapsed && !isMobile ? "w-20" : "w-64"}
        `}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <Link
            href="/"
            onClick={handleLinkClick}
            className="flex items-center gap-3 min-w-0"
          >
            <div className="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center shadow-xs shrink-0">
              <Store className="text-white w-5 h-5" />
            </div>

            {(!isCollapsed || isMobile) && (
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-gray-900 truncate leading-tight">
                  {restaurantName || "Ruchi Bazaar"}
                </h2>
                <p className="text-[11px] font-medium text-gray-500 truncate">
                  Partner Portal
                </p>
              </div>
            )}
          </Link>

          {isMobile ? (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="hidden lg:flex p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {(!isCollapsed || isMobile) && (
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Management
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === "/"
                ? pathname === "/" || pathname === "/Dashboard"
                : pathname === item.path;

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={handleLinkClick}
                title={isCollapsed && !isMobile ? item.label : undefined}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group
                  ${
                    isActive
                      ? "bg-red-600 text-white shadow-xs"
                      : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
                  }
                  ${isCollapsed && !isMobile ? "justify-center px-2" : ""}
                `}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-gray-400 group-hover:text-red-600"
                  }`}
                />
                {(!isCollapsed || isMobile) && (
                  <span className="truncate flex-1">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Partner Footer & Sign Out */}
        <div className="p-3 border-t border-gray-100 bg-gray-50/60 shrink-0 space-y-2">
          {(!isCollapsed || isMobile) && (
            <div className="flex items-center gap-2.5 px-2 py-1.5">
              <div className="w-8 h-8 rounded-full bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center shrink-0 border border-red-200">
                {userInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-gray-900 truncate">
                  {userName || "Partner"}
                </p>
                <p className="text-[11px] text-gray-500 truncate">
                  Restaurant Owner
                </p>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            title={isCollapsed && !isMobile ? "Sign Out" : undefined}
            className={`
              w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium
              text-red-600 hover:bg-red-50 transition-colors
              ${isCollapsed && !isMobile ? "justify-center px-2" : ""}
            `}
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            {(!isCollapsed || isMobile) && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {isOpen && isMobile && (
        <style jsx global>{`
          body {
            overflow: hidden;
          }
        `}</style>
      )}
    </>
  );
};

export default Sidebar;
