"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState<
    Array<{ _id: string; name: string; status: string; address?: { city?: string; state?: string } }>
  >([]);

  async function load() {
    const json = await fetch("/api/admin/branches").then((r) => r.json());
    setBranches(json.data?.branches ?? []);
  }
  useEffect(() => {
    void load();
  }, []);

  async function act(branchId: string, action: string) {
    const res = await fetch("/api/admin/branches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchId, action }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error);
    toast.success("Branch updated");
    void load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Branch management</h1>
      <div className="mt-4 space-y-3">
        {branches.map((branch) => (
          <div key={branch._id} className="mp-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold text-navy">{branch.name}</p>
              <p className="text-sm text-muted">
                {branch.address?.city}, {branch.address?.state}
              </p>
            </div>
            <Badge>{branch.status.replaceAll("_", " ")}</Badge>
            <div className="flex gap-2">
              <Button size="sm" variant="emerald" onClick={() => void act(branch._id, "approve")}>
                Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => void act(branch._id, "approve_relocation")}>
                Approve relocation
              </Button>
              <Button size="sm" variant="danger" onClick={() => void act(branch._id, "suspend")}>
                Suspend
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
