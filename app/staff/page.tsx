"use client";

import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

export default function StaffHomePage() {
  const [branches, setBranches] = useState<
    Array<{ _id: string; name: string; availabilityStatus: string; address?: { city?: string } }>
  >([]);

  useEffect(() => {
    fetch("/api/staff/me")
      .then((r) => r.json())
      .then((json) => setBranches(json.data?.staff?.branches ?? []));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Assigned branches</h1>
      <p className="mt-1 text-sm text-muted">
        You can update availability only when you are physically near an assigned branch.
      </p>
      <div className="mt-4 space-y-3">
        {branches.map((branch) => (
          <div key={branch._id} className="mp-card flex items-center justify-between p-4">
            <div>
              <p className="font-semibold text-navy">{branch.name}</p>
              <p className="text-sm text-muted">{branch.address?.city}</p>
            </div>
            <Badge>{branch.availabilityStatus}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
