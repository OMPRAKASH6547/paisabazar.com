"use client";

import { StatCard } from "@/components/shared/stat-card";
import {
  AlertTriangle,
  Building2,
  CalendarCheck,
  Shield,
  UserCheck,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function AdminHomePage() {
  const [stats, setStats] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((json) => setStats(json.data ?? {}));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Platform overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={stats.totalUsers ?? 0} icon={Users} />
        <StatCard label="Total providers" value={stats.totalProviders ?? 0} icon={Building2} />
        <StatCard label="Pending applications" value={stats.pendingApplications ?? 0} icon={UserCheck} />
        <StatCard label="Active providers" value={stats.activeProviders ?? 0} icon={Shield} />
        <StatCard label="Suspended" value={stats.suspendedProviders ?? 0} icon={AlertTriangle} />
        <StatCard label="Bookings" value={stats.totalBookings ?? 0} icon={CalendarCheck} />
        <StatCard label="Disputes" value={stats.disputes ?? 0} icon={AlertTriangle} />
        <StatCard label="Active subscriptions" value={stats.activeSubscriptions ?? 0} icon={Shield} />
      </div>
    </div>
  );
}
