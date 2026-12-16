"use client";

import { useEffect, useState } from "react";

export default function AuditPage() {
  const [logs, setLogs] = useState<
    Array<{ _id: string; action: string; entityType: string; createdAt: string; actor?: { name?: string } }>
  >([]);
  useEffect(() => {
    fetch("/api/admin/audit")
      .then((r) => r.json())
      .then((json) => setLogs(json.data?.logs ?? []));
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Audit logs</h1>
      <div className="mt-4 space-y-2">
        {logs.map((log) => (
          <p key={log._id} className="mp-card p-3 text-sm text-muted">
            {log.action} · {log.entityType} · {log.actor?.name ?? "system"} ·{" "}
            {new Date(log.createdAt).toLocaleString("en-IN")}
          </p>
        ))}
      </div>
    </div>
  );
}
