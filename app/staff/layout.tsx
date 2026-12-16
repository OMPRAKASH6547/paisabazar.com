import { DashboardShell } from "@/components/layout/dashboard-shell";

const items = [
  { href: "/staff", label: "Assigned branches", icon: "home" as const },
  { href: "/staff/availability", label: "Update availability", icon: "clock" as const },
  { href: "/staff/bookings", label: "Bookings", icon: "calendar" as const },
];

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Staff" items={items}>
      {children}
    </DashboardShell>
  );
}
