"use client";

import { useEffect, useState } from "react";

export default function ActivityPage() {
  const [logs, setLogs] = useState<Array<{ _id: string; timestamp?: string; next?: { availabilityStatus?: string }; distanceMeters?: number }>>(
    [],
  );
  useEffect(() => {
    fetch("/api/branches")
      .then((r) => r.json())
      .then(async (json) => {
        const first = json.data?.branches?.[0];
        if (!first) return;
        const detail = await fetch(`/api/branches/${first._id}`).then((r) => r.json());
        setLogs(detail.data?.availabilityLogs ?? []);
      });
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Availability logs</h1>
      <div className="mt-4 space-y-3">
        {logs.map((log) => (
          <div key={log._id} className="mp-card p-4 text-sm text-muted">
            {log.next?.availabilityStatus} · {log.distanceMeters ? `${Math.round(log.distanceMeters)} m` : "n/a"} ·{" "}
            {log.timestamp ? new Date(log.timestamp).toLocaleString("en-IN") : ""}
          </div>
        ))}
      </div>
    </div>
  );
}
