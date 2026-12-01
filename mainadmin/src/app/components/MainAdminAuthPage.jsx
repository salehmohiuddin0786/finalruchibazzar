"use client";

import Link from "next/link";
import { ShieldCheck, Utensils, CheckCircle2 } from "lucide-react";

export function MainAdminAuthPage({
  title,
  subtitle,
  children,
  footerText,
  footerHref,
  footerLabel,
}) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-[1fr_500px]">
        {/* Left Brand Panel (Desktop) */}
        <section className="relative hidden overflow-hidden bg-slate-900 text-white lg:flex flex-col justify-between p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.22),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(20,184,166,0.16),transparent_40%)]" />

          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Utensils className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight">Ruchi Bazaar</p>
              <p className="text-xs font-medium text-emerald-400">Super Admin Control</p>
            </div>
          </div>

          <div className="relative max-w-lg space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role-Protected Platform Administration
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight">
              Centralized operations for restaurants, orders, payouts, and compliance.
            </h1>

            <div className="space-y-2.5 text-sm text-slate-300">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Real-time order monitoring and rider fleet visibility</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Restaurant KYC approvals, commissions, and payout settlements</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Immutable audit trails and fraud moderation</span>
              </div>
            </div>
          </div>

          <p className="relative text-xs text-slate-400">
            Ruchi Bazaar Enterprise Console • Verified Admin Access Only
          </p>
        </section>

        {/* Right Auth Form Panel */}
        <section className="flex items-center justify-center px-4 py-8 sm:px-8 bg-slate-50">
          <div className="w-full max-w-md space-y-6 animate-page-in">
            <div className="flex items-center justify-center gap-2.5 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Utensils className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-900">Ruchi Bazaar</p>
                <p className="text-[11px] font-semibold text-emerald-600">Super Admin</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
              <div className="mb-6">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">{subtitle}</p>
              </div>

              {children}

              <p className="mt-6 text-center text-xs sm:text-sm text-slate-500">
                {footerText}{" "}
                <Link
                  href={footerHref}
                  className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                >
                  {footerLabel}
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
