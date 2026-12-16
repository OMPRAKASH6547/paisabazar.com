"use client";

import { useEffect, useState } from "react";

export function NotificationsList() {
  const [items, setItems] = useState<Array<{ _id: string; title: string; body: string; read: boolean }>>(
    [],
  );
  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((json) => setItems(json.data?.notifications ?? []));
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Notifications</h1>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item._id} className="mp-card p-4">
            <p className="font-semibold text-navy">{item.title}</p>
            <p className="text-sm text-muted">{item.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
