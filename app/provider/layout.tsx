import { DashboardShell } from "@/components/layout/dashboard-shell";

const items = [
  { href: "/provider", label: "Overview", icon: "home" as const },
  { href: "/provider/onboarding", label: "Onboarding", icon: "userPlus" as const },
  { href: "/provider/availability", label: "Availability", icon: "clock" as const },
  { href: "/provider/bookings", label: "Requests", icon: "calendar" as const },
  { href: "/provider/location", label: "Location", icon: "map" as const },
  { href: "/provider/analytics", label: "Analytics", icon: "pie" as const },
  { href: "/provider/subscription", label: "Subscription", icon: "creditCard" as const },
  { href: "/provider/notifications", label: "Notifications", icon: "bell" as const },
  { href: "/business", label: "Business / branches", icon: "building" as const },
  { href: "/provider/activity", label: "Activity logs", icon: "activity" as const },
];

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Provider" items={items}>
      {children}
    </DashboardShell>
  );
}
