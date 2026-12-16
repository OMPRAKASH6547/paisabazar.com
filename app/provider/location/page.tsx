"use client";

import { MapView } from "@/components/location/map-view";
import { useEffect, useState } from "react";

export default function ProviderLocationPage() {
  const [branches, setBranches] = useState<
    Array<{
      _id: string;
      name: string;
      address?: { full?: string; city?: string; state?: string };
      location?: { coordinates: number[] };
      status?: string;
    }>
  >([]);

  useEffect(() => {
    fetch("/api/branches")
      .then((r) => r.json())
      .then((json) => setBranches(json.data?.branches ?? []));
  }, []);

  const first = branches[0];
  const center = first?.location?.coordinates
    ? { lat: first.location.coordinates[1], lng: first.location.coordinates[0] }
    : { lat: 22.97, lng: 78.65 };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-navy">Registered locations</h1>
      <p className="text-sm text-muted">
        Changing a branch pin requires admin approval so availability geofences cannot be silently moved.
      </p>
      <MapView
        center={center}
        markers={branches
          .filter((b) => b.location?.coordinates)
          .map((b) => ({
            id: b._id,
            lat: b.location!.coordinates[1],
            lng: b.location!.coordinates[0],
            label: b.name,
          }))}
      />
      <div className="space-y-3">
        {branches.map((branch) => (
          <div key={branch._id} className="mp-card p-4">
            <p className="font-semibold text-navy">{branch.name}</p>
            <p className="text-sm text-muted">{branch.address?.full}</p>
            <p className="text-xs capitalize text-muted">Status: {branch.status?.replaceAll("_", " ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
