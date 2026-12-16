"use client";

import { Badge } from "@/components/ui/badge";
import { formatInr } from "@/lib/utils";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<
    Array<{
      _id: string;
      amount: number;
      status: string;
      serviceType: string;
      provider?: { displayName?: string };
    }>
  >([]);

  useEffect(() => {
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((json) => setBookings(json.data?.bookings ?? []));
  }, []);

  const active = bookings.filter((b) => !["completed", "cancelled"].includes(b.status));

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Active bookings</h1>
      <div className="mt-4 space-y-3">
        {active.map((booking) => (
          <Link
            key={booking._id}
            href={`/customer/bookings/${booking._id}`}
            className="mp-card flex items-center justify-between p-4"
          >
            <div>
              <p className="font-semibold text-navy">{booking.provider?.displayName ?? "Provider"}</p>
              <p className="text-sm text-muted">
                {formatInr(booking.amount)} · {booking.serviceType}
              </p>
            </div>
            <Badge>{booking.status.replaceAll("_", " ")}</Badge>
          </Link>
        ))}
        {!active.length ? <p className="text-sm text-muted">No active bookings.</p> : null}
      </div>
    </div>
  );
}
