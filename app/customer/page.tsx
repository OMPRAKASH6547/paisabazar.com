"use client";

import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Bookmark, CalendarCheck, Clock3, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CustomerHomePage() {
  const [data, setData] = useState<{
    bookings?: { status: string }[];
    saved?: unknown[];
    user?: { searchHistory?: unknown[]; name?: string };
  }>({});

  useEffect(() => {
    Promise.all([
      fetch("/api/bookings").then((r) => r.json()),
      fetch("/api/saved").then((r) => r.json()),
      fetch("/api/profile").then((r) => r.json()),
    ]).then(([bookings, saved, profile]) => {
      setData({
        bookings: bookings.data?.bookings ?? [],
        saved: saved.data?.saved ?? [],
        user: profile.data?.user,
      });
    });
  }, []);

  const active = data.bookings?.filter((b) =>
    ["requested", "accepted", "confirmed", "in_progress"].includes(b.status),
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Hello{data.user?.name ? `, ${data.user.name}` : ""}</h1>
        <p className="text-sm text-muted">Find nearby cash or digital availability without moving money through MyPaisa.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active bookings" value={active ?? 0} icon={CalendarCheck} />
        <StatCard label="Past bookings" value={data.bookings?.length ?? 0} icon={Clock3} />
        <StatCard label="Saved providers" value={data.saved?.length ?? 0} icon={Bookmark} />
        <StatCard label="Recent searches" value={data.user?.searchHistory?.length ?? 0} icon={Search} />
      </div>
      <Button asChild variant="emerald">
        <Link href="/">Search nearby</Link>
      </Button>
    </div>
  );
}
