"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function AnalyticsChart() {
  const [data, setData] = useState<Array<{ name: string; bookings: number }>>([]);

  useEffect(() => {
    fetch("/api/bookings?scope=provider")
      .then((r) => r.json())
      .then((json) => {
        const bookings = json.data?.bookings ?? [];
        const grouped = new Map<string, number>();
        for (const booking of bookings) {
          const day = new Date(booking.createdAt ?? Date.now()).toLocaleDateString("en-IN");
          grouped.set(day, (grouped.get(day) ?? 0) + 1);
        }
        setData([...grouped.entries()].map(([name, count]) => ({ name, bookings: count })));
      });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Analytics</h1>
      <div className="mp-card mt-4 h-80 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="bookings" fill="#0e9f6e" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
