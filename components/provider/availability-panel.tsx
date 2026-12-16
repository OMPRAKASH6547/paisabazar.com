"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteConfig } from "@/config/site";
import { useGeolocation } from "@/hooks/use-geolocation";
import { formatKm } from "@/lib/utils";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export function AvailabilityPanel({ title = "Availability management" }: { title?: string }) {
  const geo = useGeolocation();
  const [branches, setBranches] = useState<Array<{ _id: string; name: string; address?: { city?: string } }>>(
    [],
  );
  const [branchId, setBranchId] = useState("");
  const [form, setForm] = useState({
    cashAvailable: true,
    digitalAvailable: true,
    minAmount: 500,
    maxAmount: 20000,
    availabilityStatus: "available" as "available" | "unavailable",
  });
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/branches")
      .then((r) => r.json())
      .then((json) => {
        const list = json.data?.branches ?? [];
        setBranches(list);
        if (list[0]) setBranchId(list[0]._id);
      });
  }, []);

  async function updateAvailability() {
    if (!geo.fix) {
      geo.request();
      toast.message("Allow location so we can confirm you are near this branch.");
      return;
    }
    const res = await fetch(`/api/branches/${branchId}/availability`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, location: geo.fix }),
    });
    const json = await res.json();
    if (!json.success) {
      setMessage(json.error);
      toast.error(json.error);
      if (json.data?.verification?.distanceMeters) {
        setMessage(
          `${json.error} Distance: ${formatKm(json.data.verification.distanceMeters / 1000)}.`,
        );
      }
      return;
    }
    setMessage(
      `Updated. You were ${Math.round(json.data.verification.distanceMeters)} m from the registered point. ${json.data.disclaimer}`,
    );
    toast.success("Availability updated");
  }

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
      <p className="text-sm text-muted">{siteConfig.legal.gpsSpoofing}</p>
      <div>
        <Label>Branch</Label>
        <select
          className="mt-1 h-11 w-full rounded-xl border border-line px-3"
          value={branchId}
          onChange={(e) => setBranchId(e.target.value)}
        >
          {branches.map((branch) => (
            <option key={branch._id} value={branch._id}>
              {branch.name}
              {branch.address?.city ? ` · ${branch.address.city}` : ""}
            </option>
          ))}
        </select>
      </div>
      <label className="flex gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.cashAvailable}
          onChange={(e) => setForm({ ...form, cashAvailable: e.target.checked })}
        />
        Cash available
      </label>
      <label className="flex gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.digitalAvailable}
          onChange={(e) => setForm({ ...form, digitalAvailable: e.target.checked })}
        />
        Digital availability
      </label>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Min amount</Label>
          <Input
            type="number"
            value={form.minAmount}
            onChange={(e) => setForm({ ...form, minAmount: Number(e.target.value) })}
          />
        </div>
        <div>
          <Label>Max amount</Label>
          <Input
            type="number"
            value={form.maxAmount}
            onChange={(e) => setForm({ ...form, maxAmount: Number(e.target.value) })}
          />
        </div>
      </div>
      <select
        className="h-11 w-full rounded-xl border border-line px-3"
        value={form.availabilityStatus}
        onChange={(e) =>
          setForm({ ...form, availabilityStatus: e.target.value as "available" | "unavailable" })
        }
      >
        <option value="available">Available</option>
        <option value="unavailable">Unavailable</option>
      </select>
      <Button variant="emerald" onClick={() => void updateAvailability()}>
        Update availability
      </Button>
      {geo.fix ? (
        <p className="text-xs text-muted">
          GPS accuracy about {Math.round(geo.fix.accuracy ?? 0)} m. Retry if this looks too wide.
        </p>
      ) : null}
      {message ? <p className="rounded-xl bg-emerald-soft p-3 text-sm text-navy">{message}</p> : null}
    </div>
  );
}
