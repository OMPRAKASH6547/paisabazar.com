"use client";

import { LocationPicker, type PickedLocation } from "@/components/location/location-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function NewBranchPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<PickedLocation | null>(null);

  async function createBranch() {
    if (!picked) return toast.error("Choose a branch location.");
    const res = await fetch("/api/branches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        address: picked.address,
        location: picked.location,
        cashAvailable: true,
        digitalAvailable: true,
        minAmount: 500,
        maxAmount: 20000,
        pickup: true,
        delivery: false,
      }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error);
    toast.success("Branch submitted. Admin approval is required before availability can go live.");
    router.push("/business");
  }

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold text-navy">Register a branch anywhere</h1>
      <p className="text-sm text-muted">
        You do not need to visit the city to register it. Example: sit in Delhi, pin a branch in Patna.
        Availability updates later require someone assigned to that branch to be physically nearby.
      </p>
      <div>
        <Label>Branch name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Patna Boring Road" />
      </div>
      <LocationPicker
        title="Branch location"
        description="Search, drop a pin, type the address, or use your current GPS if this branch is where you are standing."
        value={picked}
        onChange={setPicked}
        allowAnywhere
      />
      <Button variant="emerald" onClick={() => void createBranch()}>
        Create branch
      </Button>
    </div>
  );
}
