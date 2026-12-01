"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useState, useEffect, useMemo, useSyncExternalStore } from "react";
import { navSections } from "../data/mainAdmin";
import {
  clearMainAdminSession,
  getMainAdminSessionSnapshot,
  parseMainAdminSession,
  subscribeToMainAdminSession,
} from "../lib/api";

const getServerSessionSnapshot = () => "";

const SuperSidebar = ({ isMobileOpen = false, onMobileClose }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState({});

  const sessionSnapshot = useSyncExternalStore(
    subscribeToMainAdminSession,
    getMainAdminSessionSnapshot,
    getServerSessionSnapshot
  );
  const session = useMemo(() => parseMainAdminSession(sessionSnapshot), [sessionSnapshot]);

  const adminName = session?.user?.name || "Super Admin";
  const adminEmail = session?.user?.email || "admin@ruchibazaar.in";
  const adminInitials = adminName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) {
        const savedState = localStorage.getItem("sidebarCollapsed");
        if (savedState !== null) {
          setIsCollapsed(savedState === "true");
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const toggleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("sidebarCollapsed", String(newState));
  };

  const toggleSection = (label) => {
    setCollapsedSections((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Super Admin Navigation"
        className={`
          fixed lg:sticky top-0 h-dvh lg:h-screen bg-white z-50
          border-r border-slate-200/80 flex flex-col shrink-0
          transition-all duration-300 ease-in-out
          ${isMobileOpen ? "left-0 shadow-2xl" : "-left-72 lg:left-0"}
          w-64 ${isCollapsed ? "lg:w-20" : "lg:w-64"}
        `}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <Link
            href="/SuperDashboard"
            onClick={onMobileClose}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center shadow-xs shrink-0">
              <span className="text-white font-bold text-sm tracking-tight">RB</span>
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900 truncate leading-tight">
                  Ruchi Bazaar
                </h2>
                <p className="text-[11px] font-semibold text-emerald-600 truncate">
                  Super Admin
                </p>
              </div>
            )}
          </Link>

          <button
            onClick={toggleCollapse}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>

          <button
            onClick={onMobileClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-4">
          {navSections.map((section) => {
            const isSectionCollapsed = Boolean(collapsedSections[section.label]);

            return (
              <div key={section.label} className="space-y-1">
                {!isCollapsed && (
                  <button
                    type="button"
                    onClick={() => toggleSection(section.label)}
                    className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <span>{section.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        isSectionCollapsed ? "-rotate-90" : ""
                      }`}
                    />
                  </button>
                )}

                {(!isSectionCollapsed || isCollapsed) && (
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onMobileClose}
                          title={isCollapsed ? item.name : undefined}
                          className={`
                            flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 group
                            ${
                              isActive
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                            }
                            ${isCollapsed ? "lg:justify-center lg:px-2" : ""}
                          `}
                        >
                          <Icon
                            className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                              isActive
                                ? "text-white"
                                : "text-slate-400 group-hover:text-emerald-600"
                            }`}
                          />
                          {!isCollapsed && (
                            <span className="truncate flex-1">{item.name}</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Profile & Logout */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/60 shrink-0 space-y-2">
          {!isCollapsed && (
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-[11px] font-semibold text-emerald-700 truncate">
                Platform Online
              </span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 ml-auto shrink-0" />
            </div>
          )}

          <div
            className={`flex items-center gap-2.5 px-2 py-1 ${
              isCollapsed ? "justify-center" : ""
            }`}
          >
            <Link
              href="/Profile"
              onClick={onMobileClose}
              className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0 hover:bg-emerald-200 transition-colors"
              title="View Profile"
            >
              {adminInitials || "SA"}
            </Link>

            {!isCollapsed && (
              <>
                <Link href="/Profile" onClick={onMobileClose} className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {adminName}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{adminEmail}</p>
                </Link>
                <Link
                  href="/Settings"
                  onClick={onMobileClose}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-white transition-colors"
                  aria-label="Platform Settings"
                  title="Settings"
                >
                  <Settings className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            title={isCollapsed ? "Sign Out" : undefined}
            onClick={() => {
              clearMainAdminSession();
              router.replace("/Login");
            }}
            className={`
              w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium
              text-rose-600 hover:bg-rose-50 transition-colors
              ${isCollapsed ? "lg:justify-center lg:px-2" : ""}
            `}
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default SuperSidebar;
