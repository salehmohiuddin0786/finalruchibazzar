"use client";

import { useState } from "react";
import {
  ShieldCheck,
  FileText,
  IndianRupee,
  Sparkles,
  Clock,
  Scale,
  CheckCircle2,
  Phone,
  Mail,
} from "lucide-react";
import { PartnerShell, PageHeader } from "../components/PartnerUI";

export default function PartnerPoliciesPage() {
  const [activeTab, setActiveTab] = useState("terms");

  const tabs = [
    { id: "terms", label: "Partner Terms", icon: FileText },
    { id: "payouts", label: "Commission & Payouts", icon: IndianRupee },
    { id: "safety", label: "Food Safety & FSSAI", icon: Sparkles },
    { id: "sla", label: "Order SLA & Rejections", icon: Clock },
    { id: "grievance", label: "Grievance & Support", icon: Scale },
  ];

  return (
    <PartnerShell
      title="Policies & Terms"
      subtitle="Merchant compliance guidelines, payout rules, and SLA standards"
    >
      <PageHeader
        title="Restaurant Partner Policies & Terms"
        description="Transparent operational standards, payout schedules, commission breakdowns, food safety requirements, and merchant grievance protocols."
        breadcrumbs={[{ label: "Policies & Terms" }]}
      />

      {/* Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-2 shadow-xs flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                isActive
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

      {/* Content Container */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-7 shadow-xs">
        {activeTab === "terms" && (
          <div className="space-y-5 text-sm text-gray-700 leading-relaxed">
            <div className="flex items-center gap-2.5 text-base sm:text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
              <FileText className="w-5 h-5 text-red-600 shrink-0" />
              <h2>Merchant Partner Agreement &amp; Code of Conduct</h2>
            </div>

            <p className="text-xs sm:text-sm text-gray-600">
              By registering as a Merchant Partner on Ruchi Bazaar, you agree to comply with the platform terms and conditions:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80 space-y-1.5">
                <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Menu &amp; Pricing Parity
                </h3>
                <p className="text-gray-600">
                  Dishes, prices, portion sizes, and descriptions listed on Ruchi Bazaar should generally reflect fair dine-in or takeaway rates without inflated artificial markups.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80 space-y-1.5">
                <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Timely Order Acceptance
                </h3>
                <p className="text-gray-600">
                  Orders must be accepted within <strong>2 minutes</strong> of receipt on the dashboard to prevent customer drop-off and delivery SLA breaches.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80 space-y-1.5">
                <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Tamper-Evident Packaging
                </h3>
                <p className="text-gray-600">
                  All containers and meal packets must be sealed with tamper-proof safety tape or stickers before being handed over to delivery partners.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80 space-y-1.5">
                <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Dietary Accuracy
                </h3>
                <p className="text-gray-600">
                  Strict segregation of Vegetarian, Non-Vegetarian, and Halal preparation is required. Delivery of a non-veg item marked as veg attracts heavy penalties.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "payouts" && (
          <div className="space-y-5 text-sm text-gray-700 leading-relaxed">
            <div className="flex items-center gap-2.5 text-base sm:text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
              <IndianRupee className="w-5 h-5 text-red-600 shrink-0" />
              <h2>Commission Structure &amp; Weekly Payouts</h2>
            </div>

            <p className="text-xs sm:text-sm text-gray-600">
              We maintain clear, transparent payout calculation with zero hidden fees:
            </p>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80">
                <h3 className="font-bold text-gray-900 mb-1">Flat 2% Platform Commission</h3>
                <p className="text-gray-600">
                  Platform commission is fixed at an industry-lowest <strong>2%</strong> on food sales. You retain <strong>98%</strong> of your food subtotal with zero hidden charges.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80">
                <h3 className="font-bold text-gray-900 mb-1">Flexible Payout Settlement Cycle</h3>
                <p className="text-gray-600">
                  Request on-demand payouts anytime (minimum withdrawal: <strong>₹100</strong>) or receive scheduled weekly bank transfers directly via NEFT/IMPS/UPI with authentic bank UTR tracking.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80">
                <h3 className="font-bold text-gray-900 mb-1">Zero GST Policy</h3>
                <p className="text-gray-600">
                  Our platform operates with <strong>0% GST</strong> on food items. You receive the full 98% of your culinary earnings directly into your settlement account.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "safety" && (
          <div className="space-y-5 text-sm text-gray-700 leading-relaxed">
            <div className="flex items-center gap-2.5 text-base sm:text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
              <ShieldCheck className="w-5 h-5 text-red-600 shrink-0" />
              <h2>FSSAI Compliance &amp; Kitchen Hygiene Standards</h2>
            </div>

            <p className="text-xs sm:text-sm text-gray-600">
              Maintaining the highest food hygiene safeguards both our customers and your culinary reputation:
            </p>

            <ul className="list-disc pl-5 space-y-2.5 text-xs sm:text-sm text-gray-700">
              <li>
                <strong>Active FSSAI License:</strong> Maintain valid registration at all times. Update renewal certificates 30 days prior to expiry in Store Profile settings.
              </li>
              <li>
                <strong>Food Quality Audits:</strong> Periodic surprise kitchen audits and swab testing may be conducted by certified third-party inspection agencies.
              </li>
              <li>
                <strong>Fresh Ingredients Only:</strong> No artificial, prohibited colors or expired ingredients may be used. Oils must be tested and refreshed regularly.
              </li>
              <li>
                <strong>Staff Hygiene:</strong> Kitchen staff must wear hair nets, aprons, and gloves when packaging cooked food.
              </li>
            </ul>
          </div>
        )}

        {activeTab === "sla" && (
          <div className="space-y-5 text-sm text-gray-700 leading-relaxed">
            <div className="flex items-center gap-2.5 text-base sm:text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
              <Clock className="w-5 h-5 text-red-600 shrink-0" />
              <h2>Kitchen SLA &amp; Rejection Penalties</h2>
            </div>

            <p className="text-xs sm:text-sm text-gray-600">
              Reliable preparation times ensure happy customers and positive ratings:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80">
                <h3 className="font-bold text-gray-900 mb-1">Preparation Time Accuracy</h3>
                <p className="text-gray-600">
                  Set realistic kitchen prep timers (e.g. 15–20 mins). Food must be packed and ready when the delivery rider arrives at your doorstep.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80">
                <h3 className="font-bold text-gray-900 mb-1">Out-of-Stock Item Management</h3>
                <p className="text-gray-600">
                  Toggle unavailable dishes to &quot;Out of Stock&quot; in the Menu tab immediately to prevent order cancellations.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80">
                <h3 className="font-bold text-gray-900 mb-1">Late Cancellations</h3>
                <p className="text-gray-600">
                  Merchant-initiated cancellations after 5 minutes of order acceptance damage customer trust and may incur a penalty deduction.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80">
                <h3 className="font-bold text-gray-900 mb-1">Missing Item Deductions</h3>
                <p className="text-gray-600">
                  Customer refunds resulting from verified missing dishes or sauces will be debited from the merchant payout for that ticket.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "grievance" && (
          <div className="space-y-5 text-sm text-gray-700 leading-relaxed">
            <div className="flex items-center gap-2.5 text-base sm:text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
              <Scale className="w-5 h-5 text-red-600 shrink-0" />
              <h2>Merchant Grievance Redressal &amp; Support</h2>
            </div>

            <p className="text-xs sm:text-sm text-gray-600">
              If you dispute a payout deduction, experience delivery fleet issues, or need help with your menu listing:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80 space-y-1.5">
                <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-red-600" />
                  Partner Priority Helpline
                </h3>
                <p className="text-gray-600">Dedicated phone line for active kitchen issues:</p>
                <a
                  href="tel:+919985960692"
                  className="font-bold text-red-600 hover:underline text-base block"
                >
                  +91 9985960692
                </a>
                <p className="text-gray-500 text-xs">Operating: 8:00 AM – 11:30 PM IST</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200/80 space-y-1.5">
                <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-red-600" />
                  Merchant Support Email
                </h3>
                <p className="text-gray-600">For settlement queries and commission reviews:</p>
                <a
                  href="mailto:support@digitalcrowdtech.in"
                  className="font-bold text-red-600 hover:underline text-base block"
                >
                  support@digitalcrowdtech.in
                </a>
                <p className="text-gray-500 text-xs">Turnaround: 24 to 48 hours</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </PartnerShell>
  );
}
