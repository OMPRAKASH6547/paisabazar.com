import { HomeExplorer } from "@/components/public/home-explorer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { CheckCircle2, MapPin, Shield, Smartphone, Wallet } from "lucide-react";
import Link from "next/link";

const steps = [
  {
    title: "Share location once",
    body: "We request GPS only when you search or update availability. Nothing is tracked in the background.",
    icon: MapPin,
  },
  {
    title: "See nearby availability",
    body: "Filter by amount, cash, online, pickup, or delivery. Listings are sorted by distance.",
    icon: Smartphone,
  },
  {
    title: "Send a booking request",
    body: "Providers accept or decline. Both sides confirm completion. MyPaisa never holds funds.",
    icon: Wallet,
  },
];

const faqs = [
  {
    q: "Does MyPaisa transfer money or store cash?",
    a: "No. MyPaisa is a discovery and booking marketplace. Any cash or digital exchange happens directly between you and the provider.",
  },
  {
    q: "Why do providers need to be near a branch to update availability?",
    a: "Availability for a registered branch can be updated only inside a geofence (default 200m). GPS can still be spoofed, so we add server checks, timestamps, rate limits, and audit logs.",
  },
  {
    q: "Can a business add a branch in another city?",
    a: "Yes. Branch registration can use address search or a map pin from anywhere. On-site presence is required later only to go live with availability.",
  },
  {
    q: "Is identity verification the same as banking authorization?",
    a: "No. KYC and service authorization are separate. Regulated cash, deposit, or remittance activity requires the right partner permissions.",
  },
];

export default function HomePage() {
  return (
    <div className="mp-grid">
      <HomeExplorer />

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="text-sm font-semibold text-emerald">How it works</p>
        <h2 className="mt-2 text-3xl font-bold text-navy">Nearby help, without a wallet in the middle.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="mp-card p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-soft text-emerald">
                <step.icon className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-muted">Step {index + 1}</p>
              <h3 className="mt-1 text-lg font-semibold text-navy">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2 md:items-center">
          <div>
            <Badge>Trust & verification</Badge>
            <h2 className="mt-4 text-3xl font-bold text-navy">Built for caution, not shortcuts.</h2>
            <ul className="mt-6 space-y-3 text-sm text-muted">
              {[
                "Role-based access and audited admin actions.",
                "Provider applications reviewed before public listing.",
                "Residential addresses stay approximate on the public map.",
                "Subscription required for search visibility.",
                siteConfig.legal.gpsSpoofing,
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mp-card p-8">
            <Shield className="h-8 w-8 text-emerald" />
            <h3 className="mt-4 text-xl font-semibold text-navy">Become a provider</h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              Individuals start at ₹{siteConfig.subscriptions.individual.priceInr}/month after approval.
              Business plans are configurable. Live payment collection stays off until a compliant gateway is
              connected.
            </p>
            <Button asChild className="mt-6" variant="emerald">
              <Link href="/become-a-provider">Start provider onboarding</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold text-navy">FAQs</h2>
        <div className="mt-6 space-y-3">
          {faqs.map((item) => (
            <details key={item.q} className="mp-card p-5">
              <summary className="cursor-pointer font-semibold text-navy">{item.q}</summary>
              <p className="mt-2 text-sm leading-6 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
