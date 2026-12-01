"use client";

import { useState, useEffect } from "react";
import { PartnerShell } from "./components/PartnerUI";
import { DashboardContent } from "@/components/watermelon/bionis-dashboard/components/bionis/dashboard-content";
import "@/components/watermelon/bionis-dashboard/dashboard.css";

export default function Dashboard() {
  const [restaurantData, setRestaurantData] = useState(null);

  useEffect(() => {
    try {
      const stored =
        localStorage.getItem("restaurant") ||
        sessionStorage.getItem("restaurant");
      if (stored) {
        setRestaurantData(JSON.parse(stored));
      }
    } catch (e) {
      // ignore
    }
  }, []);

  return (
    <PartnerShell
      title={restaurantData?.name || "Dashboard Overview"}
      subtitle="Live performance, incoming orders, and store operations"
    >
      <div className="bionis-dashboard">
        <DashboardContent />
      </div>
    </PartnerShell>
  );
}
