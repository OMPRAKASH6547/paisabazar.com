"use client";

import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { CalendarCheck, CheckCircle2, Clock, CreditCard } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ProviderHomePage() {
  const [state, setState] = useState<{
    provider?: { status?: string; type?: string };
    subscription?: { status?: string; endDate?: string };
    bookings?: Array<{ status: string }>;
  }>({});

  useEffect(() => {
    Promise.all([
      fetch("/api/providers/onboarding").then((r) => r.json()),
      fetch("/api/subscriptions").then((r) => r.json()),
      fetch("/api/bookings?scope=provider").then((r) => r.json()),
    ]).then(([provider, sub, bookings]) => {
      setState({
        provider: provider.data?.provider,
        subscription: sub.data?.subscription,
        bookings: bookings.data?.bookings ?? [],
      });
    });
  }, []);

  const bookings = state.bookings ?? [];
  const today = bookings.filter((b) => true).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Provider dashboard</h1>
        <p className="text-sm capitalize text-muted">
          Status: {state.provider?.status?.replaceAll("_", " ") ?? "not started"} ·{" "}
          {state.provider?.type ?? "apply from onboarding"}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total bookings" value={bookings.length} icon={CalendarCheck} />
        <StatCard label="Today's bookings" value={today} icon={Clock} />
        <StatCard
          label="Pending requests"
          value={bookings.filter((b) => b.status === "requested").length}
          icon={Clock}
        />
        <StatCard
          label="Completed"
          value={bookings.filter((b) => b.status === "completed").length}
          icon={CheckCircle2}
        />
      </div>
      <div className="mp-card p-5">
        <p className="font-semibold text-navy">Active subscription</p>
        <p className="mt-1 text-sm text-muted">
          {state.subscription?.status === "active"
            ? `Active until ${new Date(state.subscription.endDate ?? "").toDateString()}`
            : "No live subscription — you will not appear in public search."}
        </p>
        <Button asChild className="mt-3" variant="emerald">
          <Link href="/provider/subscription">Manage plan</Link>
        </Button>
      </div>
    </div>
  );
}
