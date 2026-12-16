"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AdminProvidersPage() {
  const [providers, setProviders] = useState<
    Array<{
      _id: string;
      displayName: string;
      type: string;
      status: string;
      user?: { email?: string };
    }>
  >([]);

  async function load() {
    const json = await fetch("/api/admin/providers").then((r) => r.json());
    setProviders(json.data?.providers ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function act(providerId: string, action: string) {
    const res = await fetch("/api/admin/providers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ providerId, action }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error);
    toast.success(`Provider ${action}`);
    void load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Provider approval</h1>
      <p className="text-sm text-muted">Keep identity verification separate from service authorization.</p>
      <div className="mt-4 space-y-3">
        {providers.map((provider) => (
          <div key={provider._id} className="mp-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-navy">{provider.displayName}</p>
                <p className="text-sm text-muted">
                  {provider.user?.email} · {provider.type}
                </p>
              </div>
              <Badge>{provider.status.replaceAll("_", " ")}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => void act(provider._id, "verify_identity")}>
                Verify identity
              </Button>
              <Button size="sm" variant="outline" onClick={() => void act(provider._id, "authorize")}>
                Authorization review
              </Button>
              <Button size="sm" variant="emerald" onClick={() => void act(provider._id, "approve")}>
                Approve & activate
              </Button>
              <Button size="sm" variant="danger" onClick={() => void act(provider._id, "reject")}>
                Reject
              </Button>
              <Button size="sm" variant="outline" onClick={() => void act(provider._id, "suspend")}>
                Suspend
              </Button>
              <Button size="sm" variant="outline" onClick={() => void act(provider._id, "reactivate")}>
                Reactivate
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
