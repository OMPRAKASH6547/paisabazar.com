"use client";

import { Badge } from "@/components/ui/badge";
import { MapView } from "@/components/location/map-view";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function BusinessBranchesPage() {
  const [branches, setBranches] = useState<
    Array<{
      _id: string;
      name: string;
      status: string;
      availabilityStatus: string;
      address?: { full?: string; city?: string };
      location?: { coordinates: number[] };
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy">Branches</h1>
        <Link className="text-sm font-semibold text-emerald" href="/business/new">
          Add branch
        </Link>
      </div>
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
      {branches.map((branch) => (
        <Link key={branch._id} href={`/business/${branch._id}`} className="mp-card block p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-navy">{branch.name}</p>
              <p className="text-sm text-muted">{branch.address?.full}</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline">{branch.status}</Badge>
              <Badge>{branch.availabilityStatus}</Badge>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
