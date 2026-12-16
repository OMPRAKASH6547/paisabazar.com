"use client";

import { MapView } from "@/components/location/map-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteConfig } from "@/config/site";
import { formatInr } from "@/lib/utils";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function PublicProviderPage() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const [data, setData] = useState<{
    provider?: { name: string; type: string; rating?: number };
    branches?: Array<{
      id: string;
      name?: string;
      area?: string;
      cashAvailable: boolean;
      digitalAvailable: boolean;
      minAmount: number;
      maxAmount: number;
      pickup: boolean;
      delivery: boolean;
      availabilityStatus: string;
      publicLatitude: number;
      publicLongitude: number;
    }>;
  }>({});
  const [amount, setAmount] = useState(2000);
  const [serviceType, setServiceType] = useState<"cash" | "online">("cash");
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [branchId, setBranchId] = useState(search.get("branch") ?? "");

  useEffect(() => {
    fetch(`/api/providers/${params.id}`)
      .then((r) => r.json())
      .then((json) => {
        setData(json.data ?? {});
        if (!branchId && json.data?.branches?.[0]) setBranchId(json.data.branches[0].id);
      });
  }, [params.id, branchId]);

  const branch = data.branches?.find((item) => item.id === branchId) ?? data.branches?.[0];

  async function book() {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        branchId: branch?.id,
        amount,
        serviceType,
        fulfillment,
      }),
    });
    const json = await res.json();
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!json.success) return toast.error(json.error);
    toast.success("Request sent. No funds were collected by MyPaisa.");
    router.push(`/customer/bookings/${json.data.booking._id}`);
  }

  if (!data.provider) return <div className="px-4 py-16 text-center text-muted">Loading provider…</div>;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <Badge>{data.provider.type}</Badge>
        <h1 className="mt-3 text-3xl font-bold text-navy">{data.provider.name}</h1>
        <p className="mt-2 text-sm text-muted">
          Approximate public location only. Full residential addresses are not shown for individuals.
        </p>
        {branch ? (
          <MapView
            className="mt-6 h-[320px] overflow-hidden rounded-[1.2rem] border border-line"
            center={{ lat: branch.publicLatitude, lng: branch.publicLongitude }}
            markers={[
              {
                id: branch.id,
                lat: branch.publicLatitude,
                lng: branch.publicLongitude,
                label: branch.name ?? data.provider.name,
              },
            ]}
          />
        ) : null}
      </div>
      <div className="mp-card p-6">
        <h2 className="font-semibold text-navy">Send a booking request</h2>
        <p className="mt-1 text-xs leading-5 text-muted">{siteConfig.legal.notAWallet}</p>
        <div className="mt-4 space-y-3">
          <div>
            <Label>Location</Label>
            <select
              className="mt-1 h-11 w-full rounded-xl border px-3"
              value={branch?.id}
              onChange={(e) => setBranchId(e.target.value)}
            >
              {data.branches?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name ?? item.area} · {item.availabilityStatus}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Amount</Label>
            <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
            {branch ? (
              <p className="mt-1 text-xs text-muted">
                Range {formatInr(branch.minAmount)} – {formatInr(branch.maxAmount)}
              </p>
            ) : null}
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={serviceType === "cash" ? "emerald" : "outline"}
              onClick={() => setServiceType("cash")}
            >
              Cash
            </Button>
            <Button
              type="button"
              size="sm"
              variant={serviceType === "online" ? "emerald" : "outline"}
              onClick={() => setServiceType("online")}
            >
              Online
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={fulfillment === "pickup" ? "default" : "outline"}
              onClick={() => setFulfillment("pickup")}
            >
              Pickup
            </Button>
            <Button
              type="button"
              size="sm"
              variant={fulfillment === "delivery" ? "default" : "outline"}
              onClick={() => setFulfillment("delivery")}
            >
              Delivery
            </Button>
          </div>
          <div className="rounded-xl bg-surface p-3 text-sm">
            <p>Amount {formatInr(amount)}</p>
            <p>Delivery fee {formatInr(fulfillment === "delivery" ? 49 : 0)}</p>
            <p className="text-xs text-muted">Indicative only. Payable directly between the parties.</p>
          </div>
          <Button className="w-full" variant="emerald" onClick={() => void book()}>
            Send request
          </Button>
        </div>
      </div>
    </div>
  );
}
