import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import Link from "next/link";

export default function BecomeProviderPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-navy">Become a provider</h1>
      <p className="mt-4 text-muted">
        Apply as an individual or business. Verification, administrative approval, and service authorization
        are separate steps. Public search requires an active subscription.
      </p>
      <ul className="mt-6 space-y-2 text-sm text-muted">
        <li>Individual plan: ₹{siteConfig.subscriptions.individual.priceInr}/month</li>
        <li>Business plan: configurable by Super Admin</li>
        <li>Live payments stay disabled until a compliant gateway is configured</li>
      </ul>
      <Button asChild className="mt-8" variant="emerald">
        <Link href="/provider/onboarding">Start onboarding</Link>
      </Button>
    </div>
  );
}
