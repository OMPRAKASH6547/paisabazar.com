"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/utils";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function BookingDetailPage() {
  const params = useParams<{ id: string }>();
  const [booking, setBooking] = useState<{
    amount: number;
    status: string;
    serviceType: string;
    fulfillment: string;
    charges?: { note?: string; deliveryFee?: number };
    customerCompletedAt?: string;
    providerCompletedAt?: string;
    timeline?: { status: string; note?: string; at: string }[];
    provider?: { displayName?: string };
  } | null>(null);

  async function load() {
    const json = await fetch(`/api/bookings/${params.id}`).then((r) => r.json());
    setBooking(json.data?.booking);
  }

  useEffect(() => {
    void load();
  }, [params.id]);

  async function update(status: "completed" | "cancelled" | "disputed") {
    const res = await fetch(`/api/bookings/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error);
    toast.success(json.data?.notice ?? "Updated");
    void load();
  }

  if (!booking) return <p className="text-sm text-muted">Loading booking…</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-navy">{booking.provider?.displayName}</h1>
      <Badge>{booking.status.replaceAll("_", " ")}</Badge>
      <p className="text-sm text-muted">
        {formatInr(booking.amount)} · {booking.serviceType} · {booking.fulfillment}
      </p>
      <p className="text-xs leading-5 text-muted">{booking.charges?.note}</p>
      <p className="text-xs text-muted">
        Completion: customer {booking.customerCompletedAt ? "confirmed" : "pending"} · provider{" "}
        {booking.providerCompletedAt ? "confirmed" : "pending"}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="emerald" onClick={() => void update("completed")}>
          Confirm completion
        </Button>
        <Button variant="outline" onClick={() => void update("cancelled")}>
          Cancel
        </Button>
        <Button variant="danger" onClick={() => void update("disputed")}>
          Dispute
        </Button>
      </div>
      <div className="mp-card p-4">
        <p className="font-semibold text-navy">Timeline</p>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          {booking.timeline?.map((item, index) => (
            <li key={`${item.at}-${index}`}>
              {item.status} · {item.note} · {new Date(item.at).toLocaleString("en-IN")}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
