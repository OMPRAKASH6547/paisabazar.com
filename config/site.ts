export const siteConfig = {
  name: "MyPaisa.com",
  shortName: "MyPaisa",
  tagline: "Your Money. Your Network. Your Convenience.",
  description:
    "Find cash or digital availability near you. MyPaisa connects customers with nearby individuals and businesses — a discovery and booking marketplace, not a wallet or money-transfer service.",
  url: process.env.AUTH_URL ?? "http://localhost:3000",
  defaultGeofenceRadiusMeters: 200,
  locationFixMaxAgeMs: 60_000,
  gpsMinAccuracyMeters: 80,
  publicCoordinatePrecision: 3,
  search: {
    defaultRadiusKm: 5,
    minRadiusKm: 1,
    maxRadiusKm: 25,
  },
  subscriptions: {
    customer: { priceInr: 0, label: "Free" },
    individual: { priceInr: 199, label: "Individual Provider" },
    business: { priceInr: 499, label: "Business Starter" },
  },
  legal: {
    notAWallet:
      "MyPaisa does not hold customer funds, operate a wallet, or execute money transfers. Bookings coordinate availability only. Any cash or digital exchange happens directly between the parties, subject to applicable law and authorization.",
    gpsSpoofing:
      "Browser GPS can be spoofed and is not strong proof of identity or physical presence. Sensitive actions require server-side checks, timestamps, rate limits, and audit logs. Additional safeguards apply for availability updates.",
    verificationSimulated:
      "Identity and PAN checks use authorized integrations when configured. In development they may run in simulated mode and must not be treated as real KYC or banking authorization.",
  },
} as const;

export const roles = [
  "customer",
  "individual_provider",
  "business_provider",
  "branch_manager",
  "staff",
  "super_admin",
] as const;

export type Role = (typeof roles)[number];

export const providerStatuses = [
  "draft",
  "submitted",
  "under_review",
  "identity_verified",
  "authorization_pending",
  "approved",
  "active",
  "rejected",
  "suspended",
] as const;

export const bookingStatuses = [
  "requested",
  "accepted",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
  "disputed",
] as const;

export const serviceTypes = ["cash", "online", "both"] as const;
export const fulfillmentTypes = ["pickup", "delivery"] as const;
