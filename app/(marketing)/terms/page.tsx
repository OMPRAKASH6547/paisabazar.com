import { siteConfig } from "@/config/site";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-navy">Terms of use</h1>
      <div className="mt-6 space-y-4 text-sm leading-6 text-muted">
        <p>{siteConfig.legal.notAWallet}</p>
        <p>
          Providers must hold any licenses required for the services they offer. Identity verification on
          MyPaisa does not authorize banking, cash withdrawal, deposit, or remittance activity.
        </p>
        <p>{siteConfig.legal.gpsSpoofing}</p>
        <p>
          Bookings coordinate availability only. Disputes can be opened from a booking. MyPaisa may suspend
          accounts that abuse geofencing, fake availability, or mislead customers.
        </p>
      </div>
    </div>
  );
}
