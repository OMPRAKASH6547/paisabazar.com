"use client";

import { useEffect, useState } from "react";

export default function ComplaintsPage() {
  const [items, setItems] = useState<Array<{ _id: string; subject: string; status: string }>>([]);
  useEffect(() => {
    fetch("/api/complaints")
      .then((r) => r.json())
      .then((json) => setItems(json.data?.complaints ?? []));
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Complaints</h1>
      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <div key={item._id} className="mp-card p-4">
            <p className="font-semibold text-navy">{item.subject}</p>
            <p className="text-sm capitalize text-muted">{item.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
