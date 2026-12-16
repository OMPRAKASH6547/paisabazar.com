"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function StaffAdminPage() {
  const [staff, setStaff] = useState<
    Array<{ _id: string; role: string; user?: { name?: string; email?: string } }>
  >([]);
  const [branches, setBranches] = useState<Array<{ _id: string; name: string }>>([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "staff" as "staff" | "manager",
    branchIds: [] as string[],
  });

  useEffect(() => {
    fetch("/api/staff")
      .then((r) => r.json())
      .then((json) => setStaff(json.data?.staff ?? []));
    fetch("/api/branches")
      .then((r) => r.json())
      .then((json) => setBranches(json.data?.branches ?? []));
  }, []);

  async function addStaff() {
    const res = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error);
    toast.success("Staff assigned. They can only access selected branches.");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <h1 className="text-2xl font-bold text-navy">Staff</h1>
        <div className="mt-4 space-y-3">
          {staff.map((item) => (
            <div key={item._id} className="mp-card p-4">
              <p className="font-semibold text-navy">{item.user?.name}</p>
              <p className="text-sm text-muted">
                {item.user?.email} · {item.role}
              </p>
            </div>
          ))}
        </div>
      </div>
      <form
        className="mp-card space-y-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          void addStaff();
        }}
      >
        <h2 className="font-semibold text-navy">Assign staff</h2>
        <div>
          <Label>Name</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <Label>Email</Label>
          <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <Label>Temporary password</Label>
          <Input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <select
          className="h-11 w-full rounded-xl border px-3"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value as "staff" | "manager" })}
        >
          <option value="staff">Staff</option>
          <option value="manager">Branch manager</option>
        </select>
        <div>
          <Label>Assigned branches</Label>
          <select
            multiple
            className="mt-1 min-h-24 w-full rounded-xl border px-3 py-2"
            value={form.branchIds}
            onChange={(e) =>
              setForm({
                ...form,
                branchIds: Array.from(e.target.selectedOptions).map((o) => o.value),
              })
            }
          >
            {branches.map((branch) => (
              <option key={branch._id} value={branch._id}>
                {branch.name}
              </option>
            ))}
          </select>
        </div>
        <Button variant="emerald">Add staff</Button>
      </form>
    </div>
  );
}
