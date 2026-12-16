"use client";

import { useEffect, useState } from "react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Array<{ _id: string; name: string; email: string; role: string }>>([]);
  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((json) => setUsers(json.data?.users ?? []));
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Users</h1>
      <p className="text-sm text-muted">Linked provider users. Full user directory uses the same User model.</p>
      <div className="mt-4 space-y-2">
        {users.map((user) => (
          <div key={user._id} className="mp-card p-4 text-sm">
            <p className="font-semibold text-navy">{user.name}</p>
            <p className="text-muted">
              {user.email} · {user.role}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
