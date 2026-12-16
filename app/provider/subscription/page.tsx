"use client";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function SubscriptionPage() {
  const [data, setData] = useState<{
    subscription?: { status?: string; endDate?: string; amountInr?: number };
    pricing?: { individual: number; business: number };
    paymentGatewayConfigured?: boolean;
  }>({});

  async function load() {
    const json = await fetch("/api/subscriptions").then((r) => r.json());
    setData(json.data ?? {});
  }

  useEffect(() => {
    void load();
  }, []);

  async function activate() {
    const res = await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start_simulated" }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error);
    toast.success("Simulated subscription activated. No real payment was taken.");
    void load();
  }

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold text-navy">Subscription</h1>
      <p className="text-sm text-muted">
        Individual ₹{data.pricing?.individual ?? siteConfig.subscriptions.individual.priceInr}/month ·
        Business ₹{data.pricing?.business ?? siteConfig.subscriptions.business.priceInr}/month
      </p>
      <p className="text-sm text-muted">
        {data.paymentGatewayConfigured
          ? "A payment gateway key is present. Complete licensed checkout before charging customers."
          : "Live payment processing is disabled until a compliant payment gateway is configured."}
      </p>
      <div className="mp-card p-5">
        <p className="font-semibold text-navy">
          Current status: {data.subscription?.status ?? "none"}
        </p>
        {data.subscription?.endDate ? (
          <p className="text-sm text-muted">
            Renews / expires {new Date(data.subscription.endDate).toDateString()}
          </p>
        ) : null}
      </div>
      <Button variant="emerald" onClick={() => void activate()}>
        Activate simulated plan
      </Button>
    </div>
  );
}
