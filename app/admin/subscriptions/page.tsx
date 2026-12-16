import { SettingsForm } from "@/components/admin/settings-form";

export default function AdminSubscriptionsPage() {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-navy">Subscription management</h1>
      <p className="mb-6 text-sm text-muted">
        Pricing is configurable here. Real checkout is not enabled until a licensed payment gateway is added.
      </p>
      <SettingsForm />
    </div>
  );
}
