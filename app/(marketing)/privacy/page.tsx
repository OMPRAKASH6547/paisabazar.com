import { siteConfig } from "@/config/site";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-navy">Privacy policy</h1>
      <div className="mt-6 space-y-4 text-sm leading-6 text-muted">
        <p>
          MyPaisa collects account details, booking records, and location data only when you grant permission
          for a specific action such as search, branch registration, or availability updates.
        </p>
        <p>We do not silently track your GPS and we do not run background location tracking.</p>
        <p>Residential addresses are minimized on public listings. Precise coordinates stay internal.</p>
        <p>{siteConfig.legal.notAWallet}</p>
      </div>
    </div>
  );
}
