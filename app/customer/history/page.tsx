"use client";

import { Badge } from "@/components/ui/badge";
import { formatInr } from "@/lib/utils";
import { useEffect, useState } from "react";

export default function HistoryPage() {
  const [bookings, setBookings] = useState<Array<{ _id: string; amount: number; status: string }>>([]);
  useEffect(() => {
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((json) => setBookings(json.data?.bookings ?? []));
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Booking history</h1>
      <div className="mt-4 space-y-3">
        {bookings.map((booking) => (
          <div key={booking._id} className="mp-card flex items-center justify-between p-4">
            <p className="text-sm text-navy">{formatInr(booking.amount)}</p>
            <Badge variant="outline">{booking.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
