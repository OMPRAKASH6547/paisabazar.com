"use client";

import { LocationPicker, type PickedLocation } from "@/components/location/location-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteConfig } from "@/config/site";
import { useState } from "react";
import { toast } from "sonner";

const steps = ["Personal details", "Provider type", "Verification", "Services", "Submit"];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<PickedLocation | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    type: "individual" as "individual" | "business",
    pan: "",
    identityConsent: false,
    cash: true,
    digital: true,
    pickup: true,
    delivery: false,
    minAmount: 500,
    maxAmount: 20000,
    businessName: "",
    gstin: "",
  });
  const [result, setResult] = useState<string | null>(null);

  async function submit() {
    if (!picked) return toast.error("Add a location before submitting.");
    const res = await fetch("/api/providers/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        address: picked.address,
        location: picked.location,
      }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error);
    setResult(
      `Application ${json.data.status.replaceAll("_", " ")}. PAN/identity mode: ${
        json.data.verification.simulated ? "simulated" : "live"
      }.`,
    );
    toast.success("Application submitted for review.");
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-navy">Provider onboarding</h1>
      <p className="mt-1 text-sm text-muted">
        Identity verification is separate from banking or cash-handling authorization.
      </p>
      <div className="mt-6 flex gap-2 overflow-x-auto">
        {steps.map((label, index) => (
          <button
            key={label}
            onClick={() => setStep(index)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              step === index ? "bg-navy text-white" : "bg-emerald-soft text-muted"
            }`}
          >
            {index + 1}. {label}
          </button>
        ))}
      </div>

      <div className="mp-card mt-6 space-y-4 p-6">
        {step === 0 ? (
          <>
            <div>
              <Label>Full name</Label>
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div>
              <Label>Mobile</Label>
              <Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <LocationPicker
              title="Your current / residential location"
              description="We’ll request GPS with your consent, then you can correct the pin or address."
              value={picked}
              onChange={setPicked}
            />
          </>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {(["individual", "business"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setForm({ ...form, type })}
                className={`rounded-2xl border p-5 text-left ${
                  form.type === type ? "border-emerald bg-emerald-soft" : "border-line"
                }`}
              >
                <p className="font-semibold capitalize text-navy">{type} provider</p>
                <p className="mt-1 text-sm text-muted">
                  {type === "individual"
                    ? "One service point. Public listings hide your exact street address."
                    : "Add branches anywhere, including cities you are not standing in today."}
                </p>
              </button>
            ))}
            {form.type === "business" ? (
              <>
                <div>
                  <Label>Business name</Label>
                  <Input
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>GSTIN (optional)</Label>
                  <Input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        {step === 2 ? (
          <>
            <p className="text-sm text-muted">{siteConfig.legal.verificationSimulated}</p>
            <div>
              <Label>PAN</Label>
              <Input
                placeholder="ABCDE1234F"
                value={form.pan}
                onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })}
              />
            </div>
            <label className="flex items-start gap-2 text-sm text-muted">
              <input
                type="checkbox"
                className="mt-1"
                checked={form.identityConsent}
                onChange={(e) => setForm({ ...form, identityConsent: e.target.checked })}
              />
              I consent to identity and address verification. This does not authorize banking services.
            </label>
          </>
        ) : null}

        {step === 3 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <input
                type="checkbox"
                checked={form.cash}
                onChange={(e) => setForm({ ...form, cash: e.target.checked })}
              />{" "}
              Cash availability
            </label>
            <label className="text-sm">
              <input
                type="checkbox"
                checked={form.digital}
                onChange={(e) => setForm({ ...form, digital: e.target.checked })}
              />{" "}
              Digital availability
            </label>
            <label className="text-sm">
              <input
                type="checkbox"
                checked={form.pickup}
                onChange={(e) => setForm({ ...form, pickup: e.target.checked })}
              />{" "}
              Pickup
            </label>
            <label className="text-sm">
              <input
                type="checkbox"
                checked={form.delivery}
                onChange={(e) => setForm({ ...form, delivery: e.target.checked })}
              />{" "}
              Delivery (only if legally authorized)
            </label>
            <div>
              <Label>Minimum amount</Label>
              <Input
                type="number"
                value={form.minAmount}
                onChange={(e) => setForm({ ...form, minAmount: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Maximum amount</Label>
              <Input
                type="number"
                value={form.maxAmount}
                onChange={(e) => setForm({ ...form, maxAmount: Number(e.target.value) })}
              />
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-3 text-sm text-muted">
            <p>
              Submit your application for review. Super Admin must approve before you can subscribe and appear
              in public search.
            </p>
            {result ? <p className="rounded-xl bg-emerald-soft p-3 text-emerald-dark">{result}</p> : null}
            <Button variant="emerald" onClick={() => void submit()}>
              Submit application
            </Button>
          </div>
        ) : null}

        <div className="flex justify-between pt-2">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
          <Button disabled={step === 4} onClick={() => setStep((s) => s + 1)}>
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
