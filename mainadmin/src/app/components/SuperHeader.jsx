"use client";

import { useState, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import {
  Bell,
  Search,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Menu,
  ChevronRight,
  X,
  Mail,
  Award,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  clearMainAdminSession,
  getMainAdminSessionSnapshot,
  parseMainAdminSession,
  subscribeToMainAdminSession,
} from "../lib/api";
import { useMainAdminData } from "../lib/useMainAdminData";
import { navSections } from "../data/mainAdmin";

const getServerSessionSnapshot = () => "";

const allNavItems = navSections.flatMap((section) =>
  section.items.map((item) => ({ ...item, section: section.label }))
);

const SuperHeader = ({ onMenuClick }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [realtimeNotifications, setRealtimeNotifications] = useState([]);

  const sessionSnapshot = useSyncExternalStore(
    subscribeToMainAdminSession,
    getMainAdminSessionSnapshot,
    getServerSessionSnapshot
  );
  const session = useMemo(() => parseMainAdminSession(sessionSnapshot), [sessionSnapshot]);
  const { rows: notificationRows } = useMainAdminData("/mainadmin/notifications");

  const notificationRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  const currentNav = useMemo(() => {
    const match = allNavItems.find((item) => item.href === pathname);
    if (match) return match;
    if (pathname === "/Profile") return { name: "Admin Profile", section: "Account" };
    if (pathname === "/documents/all") return { name: "All Documents", section: "Operate" };
    return { name: "Super Admin", section: "Platform" };
  }, [pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allNavItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    const handleAdminOrder = (e) => {
      const order = e.detail;
      if (!order) return;
      const orderId = order.id || order.orderId;
      setRealtimeNotifications((prev) => [
        {
          id: `live-${orderId}-${Date.now()}`,
          title: `New Order #${order.orderNumber || orderId}`,
          message: `${order.restaurant?.name || order.restaurantName || "Restaurant"} • ₹${
            order.totalAmount || order.total || order.amount || 0
          }`,
          time: "Just now",
          type: "order",
          read: false,
        },
        ...prev.filter((item) => !item.id.startsWith(`live-${orderId}-`)),
      ]);
    };
    window.addEventListener("ruchi-admin-order-received", handleAdminOrder);
    return () => window.removeEventListener("ruchi-admin-order-received", handleAdminOrder);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const notifications = [
    ...realtimeNotifications,
    ...notificationRows.map((row, index) => ({
      id: row.id || index + 1,
      title: row.title,
      message: `${row.channel || "Notification"} • ${row.audience || "Admins"}`,
      time: row.status || "Live",
      type:
        row.channel === "Email"
          ? "order"
          : row.channel === "SMS"
          ? "payment"
          : "vendor",
      read: row.status === "Sent" || row.status === "Logged",
    })),
  ];

  const unreadCount = notifications.filter((n) => !n.read).length;
  const adminName = session?.user?.name || "Super Admin";
  const adminEmail = session?.user?.email || "admin@ruchibazaar.in";
  const adminInitials = adminName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    clearMainAdminSession();
    setShowProfileMenu(false);
    router.replace("/Login");
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "order":
        return { icon: Mail, bg: "bg-blue-50", color: "text-blue-600" };
      case "vendor":
        return { icon: User, bg: "bg-emerald-50", color: "text-emerald-600" };
      case "delivery":
        return { icon: Award, bg: "bg-emerald-50", color: "text-emerald-600" };
      case "payment":
        return { icon: Calendar, bg: "bg-amber-50", color: "text-amber-600" };
      default:
        return { icon: Bell, bg: "bg-slate-100", color: "text-slate-600" };
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shrink-0">
      <div className="h-16 px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Hamburger + Breadcrumb Context */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={onMenuClick}
            className="lg:hidden shrink-0 p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 active:scale-95 transition-all"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <span className="hidden sm:inline">{currentNav.section}</span>
              <ChevronRight className="w-3.5 h-3.5 hidden sm:inline" />
              <span className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {currentNav.name}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Module Search + Notifications + Account */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Quick Module Search */}
          <div className="relative hidden md:block" ref={searchRef}>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Jump to module..."
              value={searchQuery}
              onFocus={() => setShowSearchDropdown(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchDropdown(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchResults.length > 0) {
                  router.push(searchResults[0].href);
                  setSearchQuery("");
                  setShowSearchDropdown(false);
                }
              }}
              className="w-48 lg:w-64 pl-9 pr-8 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {showSearchDropdown && searchResults.length > 0 && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl py-1.5 z-50 animate-page-in">
                <p className="px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Quick Navigation
                </p>
                {searchResults.slice(0, 7).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      onClick={() => {
                        router.push(item.href);
                        setSearchQuery("");
                        setShowSearchDropdown(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2.5 transition-colors"
                    >
                      <Icon className="w-4 h-4 text-slate-400" />
                      <span className="font-medium flex-1 truncate">{item.name}</span>
                      <span className="text-[11px] text-slate-400">{item.section}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center shadow-xs">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="fixed left-3 right-3 z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-page-in sm:absolute sm:left-auto sm:right-0 sm:w-96">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    {unreadCount} new
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500">
                      No new notifications
                    </div>
                  ) : (
                    notifications.slice(0, 10).map((n) => {
                      const { icon: Icon, bg, color } = getNotificationIcon(n.type);
                      return (
                        <div
                          key={n.id}
                          className={`p-3.5 flex items-start gap-3 hover:bg-slate-50 transition-colors ${
                            !n.read ? "bg-emerald-50/30" : ""
                          }`}
                        >
                          <div className={`p-2 rounded-xl shrink-0 ${bg}`}>
                            <Icon className={`w-4 h-4 ${color}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {n.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">
                              {n.message}
                            </p>
                          </div>
                          <span className="text-[10px] font-medium text-slate-400 shrink-0">
                            {n.time}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="p-2.5 border-t border-slate-100 bg-slate-50/60 text-center">
                  <Link
                    href="/Notifications"
                    onClick={() => setShowNotifications(false)}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Account Menu */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-1 sm:px-2 sm:py-1.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 transition-colors"
              aria-expanded={showProfileMenu}
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {adminInitials || "SA"}
              </div>
              <div className="hidden md:block text-left max-w-[120px]">
                <p className="text-xs font-semibold text-slate-900 truncate leading-tight">
                  {adminName}
                </p>
                <p className="text-[11px] text-slate-500 truncate leading-tight">
                  Super Admin
                </p>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 hidden md:block transition-transform duration-150 ${
                  showProfileMenu ? "rotate-180" : ""
                }`}
              />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl py-1.5 z-50 animate-page-in">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {adminName}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{adminEmail}</p>
                </div>

                <Link
                  href="/Profile"
                  onClick={() => setShowProfileMenu(false)}
                  className="px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  Admin Profile
                </Link>

                <Link
                  href="/Settings"
                  onClick={() => setShowProfileMenu(false)}
                  className="px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  Platform Settings
                </Link>

                <Link
                  href="/Policies"
                  onClick={() => setShowProfileMenu(false)}
                  className="px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                >
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  Platform Policies
                </Link>

                <div className="border-t border-slate-100 my-1" />

                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default SuperHeader;
