"use client";

import { useEffect, useState } from "react";

export default function SavedPage() {
  const [saved, setSaved] = useState<Array<{ _id: string; displayName: string }>>([]);
  useEffect(() => {
    fetch("/api/saved")
      .then((r) => r.json())
      .then((json) => setSaved(json.data?.saved ?? []));
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Saved providers</h1>
      <div className="mt-4 space-y-3">
        {saved.map((item) => (
          <div key={item._id} className="mp-card p-4 font-medium text-navy">
            {item.displayName}
          </div>
        ))}
        {!saved.length ? <p className="text-sm text-muted">You have not saved providers yet.</p> : null}
      </div>
    </div>
  );
}
