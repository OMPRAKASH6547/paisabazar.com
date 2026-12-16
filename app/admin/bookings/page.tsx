"use client";

import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Array<{ _id: string; amount: number; status: string }>>([]);
  useEffect(() => {
    fetch("/api/bookings?scope=provider")
      .then((r) => r.json())
      .then((json) => setBookings(json.data?.bookings ?? []));
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Bookings & disputes</h1>
      <div className="mt-4 space-y-2">
        {bookings.map((booking) => (
          <div key={booking._id} className="mp-card flex items-center justify-between p-4">
            <p className="text-sm text-navy">₹{booking.amount}</p>
            <Badge variant={booking.status === "disputed" ? "danger" : "emerald"}>{booking.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
