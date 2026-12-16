import { DashboardShell } from "@/components/layout/dashboard-shell";

const items = [
  { href: "/customer", label: "Overview", icon: "home" as const },
  { href: "/customer/search", label: "Nearby", icon: "search" as const },
  { href: "/customer/bookings", label: "Bookings", icon: "calendar" as const },
  { href: "/customer/history", label: "History", icon: "history" as const },
  { href: "/customer/saved", label: "Saved", icon: "bookmark" as const },
  { href: "/customer/notifications", label: "Notifications", icon: "bell" as const },
  { href: "/customer/profile", label: "Profile", icon: "settings" as const },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Customer" items={items}>
      {children}
    </DashboardShell>
  );
}
