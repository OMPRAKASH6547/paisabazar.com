"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export function SettingsForm() {
  const [settings, setSettings] = useState({
    geofenceRadiusMeters: 200,
    gpsMinAccuracyMeters: 80,
    individualPlanPriceInr: 199,
    businessPlanPriceInr: 499,
    searchDefaultRadiusKm: 5,
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((json) => json.data?.settings && setSettings(json.data.settings));
  }, []);

  async function save() {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error);
    toast.success("Settings saved");
  }

  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-bold text-navy">Platform settings</h1>
      <div>
        <Label>Geofence radius (meters)</Label>
        <Input
          type="number"
          value={settings.geofenceRadiusMeters}
          onChange={(e) => setSettings({ ...settings, geofenceRadiusMeters: Number(e.target.value) })}
        />
      </div>
      <div>
        <Label>Minimum GPS accuracy (meters)</Label>
        <Input
          type="number"
          value={settings.gpsMinAccuracyMeters}
          onChange={(e) => setSettings({ ...settings, gpsMinAccuracyMeters: Number(e.target.value) })}
        />
      </div>
      <div>
        <Label>Individual plan ₹/month</Label>
        <Input
          type="number"
          value={settings.individualPlanPriceInr}
          onChange={(e) => setSettings({ ...settings, individualPlanPriceInr: Number(e.target.value) })}
        />
      </div>
      <div>
        <Label>Business plan ₹/month</Label>
        <Input
          type="number"
          value={settings.businessPlanPriceInr}
          onChange={(e) => setSettings({ ...settings, businessPlanPriceInr: Number(e.target.value) })}
        />
      </div>
      <Button variant="emerald" onClick={() => void save()}>
        Save settings
      </Button>
    </div>
  );
}
