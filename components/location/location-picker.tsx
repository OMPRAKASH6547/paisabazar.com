"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapView } from "@/components/location/map-view";
import { useGeolocation } from "@/hooks/use-geolocation";
import { Loader2, MapPin, Search } from "lucide-react";
import { useEffect, useState } from "react";
import type { Address, LocationFix } from "@/types";

export interface PickedLocation {
  address: Address;
  location: LocationFix;
}

interface ReverseResponse {
  success: boolean;
  data?: {
    fullAddress: string;
    line1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
}

export function LocationPicker({
  title = "Location",
  description = "We only request GPS when you choose to share it.",
  value,
  onChange,
  allowAnywhere = true,
}: {
  title?: string;
  description?: string;
  value?: PickedLocation | null;
  onChange: (value: PickedLocation) => void;
  allowAnywhere?: boolean;
}) {
  const geo = useGeolocation();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{ label: string; latitude: number; longitude: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [center, setCenter] = useState({ lat: 20.5937, lng: 78.9629 });

  async function applyCoords(lat: number, lng: number, accuracy?: number) {
    setLoading(true);
    try {
      const res = await fetch("/api/location/reverse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude: lat, longitude: lng }),
      });
      const json = (await res.json()) as ReverseResponse;
      const data = json.data;
      const picked: PickedLocation = {
        address: {
          full: data?.fullAddress ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          line1: data?.line1,
          city: data?.city,
          state: data?.state,
          postalCode: data?.postalCode,
          country: data?.country ?? "India",
        },
        location: {
          latitude: lat,
          longitude: lng,
          accuracy,
          capturedAt: new Date().toISOString(),
        },
      };
      setCenter({ lat, lng });
      onChange(picked);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (geo.fix) {
      void applyCoords(geo.fix.latitude, geo.fix.longitude, geo.fix.accuracy);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.fix]);

  async function searchAddress() {
    if (!query.trim()) return;
    const res = await fetch(`/api/location/search?q=${encodeURIComponent(query)}`);
    const json = await res.json();
    setSuggestions(json.data ?? []);
  }

  const selected = value;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-navy">{title}</h3>
        <p className="text-sm text-muted">{description}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="emerald" onClick={geo.request}>
          {geo.status === "prompting" ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
          Use current location
        </Button>
        {allowAnywhere ? (
          <p className="self-center text-xs text-muted">
            You can also search any address or drop a pin. Branch registration does not require you to be on-site.
          </p>
        ) : null}
      </div>
      {geo.error ? <p className="text-sm text-danger">{geo.error}</p> : null}
      <div className="flex gap-2">
        <Input
          placeholder="Search an address, area, or city"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), void searchAddress())}
        />
        <Button type="button" variant="outline" onClick={() => void searchAddress()}>
          <Search className="h-4 w-4" />
        </Button>
      </div>
      {suggestions.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          {suggestions.map((item) => (
            <button
              type="button"
              key={`${item.latitude}-${item.longitude}-${item.label}`}
              className="block w-full border-b border-line px-3 py-2 text-left text-sm last:border-0 hover:bg-emerald-soft"
              onClick={() => {
                setSuggestions([]);
                setQuery(item.label);
                void applyCoords(item.latitude, item.longitude);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
      <MapView
        center={center}
        markers={
          selected
            ? [{ id: "picked", lat: selected.location.latitude, lng: selected.location.longitude }]
            : []
        }
        onSelect={(lat, lng) => void applyCoords(lat, lng)}
        className="h-[280px] overflow-hidden rounded-[1.1rem] border border-line"
      />
      {loading ? <p className="text-xs text-muted">Resolving address…</p> : null}
      {selected ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Full address</Label>
            <Input
              value={selected.address.full ?? ""}
              onChange={(e) =>
                onChange({ ...selected, address: { ...selected.address, full: e.target.value } })
              }
            />
          </div>
          <div>
            <Label>City</Label>
            <Input
              value={selected.address.city ?? ""}
              onChange={(e) =>
                onChange({ ...selected, address: { ...selected.address, city: e.target.value } })
              }
            />
          </div>
          <div>
            <Label>State</Label>
            <Input
              value={selected.address.state ?? ""}
              onChange={(e) =>
                onChange({ ...selected, address: { ...selected.address, state: e.target.value } })
              }
            />
          </div>
          <div>
            <Label>Postal code</Label>
            <Input
              value={selected.address.postalCode ?? ""}
              onChange={(e) =>
                onChange({
                  ...selected,
                  address: { ...selected.address, postalCode: e.target.value },
                })
              }
            />
          </div>
          <div>
            <Label>Latitude / Longitude</Label>
            <Input
              readOnly
              value={`${selected.location.latitude.toFixed(6)}, ${selected.location.longitude.toFixed(6)}`}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
