"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";
import Sidebar from "./Sidebar";
import Header from "./Header";

/**
 * Unified Partner Shell — consistent Sidebar + Header + Responsive Main Viewport
 */
export function PartnerShell({
  title,
  subtitle,
  children,
  headerActions,
  maxWidth = "max-w-7xl",
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      if (desktop) setSidebarOpen(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900 flex flex-col lg:flex-row overflow-x-hidden">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <Header
          title={title}
          subtitle={subtitle}
          onMenuClick={() => setSidebarOpen(true)}
          sidebarOpen={!isDesktop && sidebarOpen}
          actions={headerActions}
        />

        <main className="flex-1 w-full px-3 sm:px-5 md:px-6 lg:px-8 py-4 sm:py-6 animate-page-in">
          <div className={`${maxWidth} mx-auto w-full space-y-6`}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

/**
 * Standardized Page Header with Breadcrumbs & Action Bar
 */
export function PageHeader({
  title,
  description,
  breadcrumbs = [],
  actions,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1.5 flex-wrap"
          >
            <Link href="/" className="hover:text-red-600 transition-colors">
              Dashboard
            </Link>
            {breadcrumbs.map((crumb, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-red-600 transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-gray-700 font-semibold">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

/**
 * Clean SaaS KPI Card
 */
export function KpiCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "neutral", // "red" | "emerald" | "amber" | "blue" | "neutral"
  trend,
}) {
  const toneStyles = {
    red: "bg-red-50 text-red-600 border-red-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    neutral: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-gray-300/80 transition-all duration-200 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider truncate">
            {label}
          </p>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1.5 tracking-tight truncate">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl border shrink-0 ${toneStyles[tone] || toneStyles.neutral}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtext || trend) && (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs">
          {subtext && <span className="text-gray-500 truncate">{subtext}</span>}
          {trend && (
            <span className="font-semibold text-emerald-600 shrink-0">{trend}</span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Unified Status Badge
 */
export function StatusBadge({ status, label }) {
  const normalized = String(status || "").toLowerCase();
  const styles = {
    pending: "bg-blue-50 text-blue-700 border-blue-200",
    confirmed: "bg-cyan-50 text-cyan-700 border-cyan-200",
    preparing: "bg-amber-50 text-amber-700 border-amber-200",
    ready: "bg-purple-50 text-purple-700 border-purple-200",
    "on the way": "bg-indigo-50 text-indigo-700 border-indigo-200",
    delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    inactive: "bg-gray-100 text-gray-600 border-gray-200",
  };

  const dotColors = {
    pending: "bg-blue-500",
    confirmed: "bg-cyan-500",
    preparing: "bg-amber-500",
    ready: "bg-purple-500",
    "on the way": "bg-indigo-500",
    delivered: "bg-emerald-500",
    completed: "bg-emerald-500",
    paid: "bg-emerald-500",
    active: "bg-emerald-500",
    cancelled: "bg-red-500",
    rejected: "bg-red-500",
    inactive: "bg-gray-400",
  };

  const badgeClass = styles[normalized] || "bg-gray-100 text-gray-700 border-gray-200";
  const dotClass = dotColors[normalized] || "bg-gray-400";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border capitalize whitespace-nowrap ${badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      {label || status || "Unknown"}
    </span>
  );
}

/**
 * Clean Empty State
 */
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-8 sm:p-12 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base sm:text-lg font-semibold text-gray-900">{title}</h3>
      {description && (
        <p className="text-xs sm:text-sm text-gray-500 mt-1.5 max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/**
 * Feedback Banners (Error with Retry & Success Toast)
 */
export function FeedbackBanner({ type = "error", message, onRetry, onDismiss }) {
  if (!message) return null;
  const isError = type === "error";

  return (
    <div
      role="alert"
      className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm ${
        isError
          ? "bg-red-50 border-red-200 text-red-800"
          : "bg-emerald-50 border-emerald-200 text-emerald-800"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isError ? (
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        )}
        <span className="font-medium break-words">{message}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 font-semibold hover:bg-red-100 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-current opacity-70 hover:opacity-100 font-semibold px-1.5"
            aria-label="Dismiss"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Skeleton Loader for Cards & Tables
 */
export function SkeletonGrid({ count = 4, cols = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" }) {
  return (
    <div className={`grid ${cols} gap-4`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-3 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="h-3 w-24 bg-gray-200 rounded" />
            <div className="h-9 w-9 bg-gray-100 rounded-xl" />
          </div>
          <div className="h-7 w-32 bg-gray-200 rounded" />
          <div className="h-3 w-40 bg-gray-100 rounded" />
        </div>
      ))}
    </div>
  );
}
