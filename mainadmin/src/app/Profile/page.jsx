"use client";

import { useMemo, useSyncExternalStore } from "react";
import { CalendarDays, Mail, ShieldCheck, UserRound } from "lucide-react";
import SuperLayout from "../SuperLayout/page";
import {
  getMainAdminSessionSnapshot,
  parseMainAdminSession,
  subscribeToMainAdminSession,
} from "../lib/api";

const getServerSessionSnapshot = () => "";

export default function Profile() {
  const sessionSnapshot = useSyncExternalStore(
    subscribeToMainAdminSession,
    getMainAdminSessionSnapshot,
    getServerSessionSnapshot
  );
  const session = useMemo(() => parseMainAdminSession(sessionSnapshot), [sessionSnapshot]);
  const admin = session?.user || {};
  const adminName = admin.name || "Super Admin";
  const adminEmail = admin.email || "admin@ruchibazaar.in";
  const initials = adminName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const profileItems = [
    { label: "Full Name", value: adminName, icon: UserRound },
    { label: "Email Address", value: adminEmail, icon: Mail },
    { label: "Access Role", value: "Super Admin", icon: ShieldCheck },
    {
      label: "Session Status",
      value: session?.token ? "Authenticated" : "Checking",
      icon: CalendarDays,
    },
  ];

  return (
    <SuperLayout>
      <div className="min-w-0 space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Admin Profile
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Super Admin account details used for platform governance and audit logging.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-lg font-bold text-white shadow-xs">
              {initials || "SA"}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-slate-900 truncate">{adminName}</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  Active Session
                </span>
              </div>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500 truncate">{adminEmail}</p>
            </div>
          </div>

          <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
            {profileItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center gap-2 text-slate-500">
                    <Icon className="h-4 w-4 text-emerald-600" />
                    <p className="text-[11px] font-semibold uppercase tracking-wider">
                      {item.label}
                    </p>
                  </div>
                  <p className="mt-2.5 break-words text-sm font-bold text-slate-900">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </SuperLayout>
  );
}
