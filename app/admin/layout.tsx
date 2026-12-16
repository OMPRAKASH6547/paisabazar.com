import { DashboardShell } from "@/components/layout/dashboard-shell";

const items = [
  { href: "/admin", label: "Overview", icon: "home" as const },
  { href: "/admin/providers", label: "Providers", icon: "shield" as const },
  { href: "/admin/branches", label: "Branches", icon: "building" as const },
  { href: "/admin/users", label: "Users", icon: "users" as const },
  { href: "/admin/bookings", label: "Bookings", icon: "clipboard" as const },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: "creditCard" as const },
  { href: "/admin/complaints", label: "Complaints", icon: "flag" as const },
  { href: "/admin/audit", label: "Audit logs", icon: "activity" as const },
  { href: "/admin/settings", label: "Settings", icon: "settings" as const },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Super Admin" items={items}>
      {children}
    </DashboardShell>
  );
}
