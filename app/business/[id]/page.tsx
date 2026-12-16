"use client";

import { AvailabilityPanel } from "@/components/provider/availability-panel";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function BranchDetailPage() {
  const params = useParams<{ id: string }>();
  const [detail, setDetail] = useState<{
    branch?: { name?: string; address?: { full?: string } };
    locationLogs?: Array<{ _id: string; distanceMeters: number; result: string; createdAt: string }>;
  }>({});

  useEffect(() => {
    fetch(`/api/branches/${params.id}`)
      .then((r) => r.json())
      .then((json) => setDetail(json.data ?? {}));
  }, [params.id]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">{detail.branch?.name}</h1>
        <p className="text-sm text-muted">{detail.branch?.address?.full}</p>
      </div>
      <AvailabilityPanel title="Update this branch" />
      <div>
        <h2 className="font-semibold text-navy">Location verification history</h2>
        <div className="mt-3 space-y-2">
          {detail.locationLogs?.map((log) => (
            <p key={log._id} className="text-sm text-muted">
              {log.result} · {Math.round(log.distanceMeters)} m ·{" "}
              {new Date(log.createdAt).toLocaleString("en-IN")}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
