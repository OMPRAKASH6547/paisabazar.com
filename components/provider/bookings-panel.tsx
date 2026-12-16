"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/utils";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export function BookingsPanel() {
  const [bookings, setBookings] = useState<
    Array<{
      _id: string;
      amount: number;
      status: string;
      serviceType: string;
      customer?: { name?: string };
    }>
  >([]);

  async function load() {
    const json = await fetch("/api/bookings?scope=provider").then((r) => r.json());
    setBookings(json.data?.bookings ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function update(id: string, status: string) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error);
    toast.success("Booking updated. This is not a payment confirmation.");
    void load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Customer requests</h1>
      <div className="mt-4 space-y-3">
        {bookings.map((booking) => (
          <div key={booking._id} className="mp-card p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-navy">{booking.customer?.name ?? "Customer"}</p>
                <p className="text-sm text-muted">
                  {formatInr(booking.amount)} · {booking.serviceType}
                </p>
              </div>
              <Badge>{booking.status.replaceAll("_", " ")}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => void update(booking._id, "accepted")}>
                Accept
              </Button>
              <Button size="sm" variant="outline" onClick={() => void update(booking._id, "confirmed")}>
                Confirm
              </Button>
              <Button size="sm" variant="outline" onClick={() => void update(booking._id, "in_progress")}>
                In progress
              </Button>
              <Button size="sm" variant="emerald" onClick={() => void update(booking._id, "completed")}>
                Confirm complete
              </Button>
              <Button size="sm" variant="danger" onClick={() => void update(booking._id, "cancelled")}>
                Reject
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
