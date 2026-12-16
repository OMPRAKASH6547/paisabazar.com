import { DashboardShell } from "@/components/layout/dashboard-shell";

const items = [
  { href: "/business", label: "Branches", icon: "building" as const },
  { href: "/business/new", label: "Add branch", icon: "map" as const },
  { href: "/business/staff", label: "Staff", icon: "users" as const },
  { href: "/business/analytics", label: "Branch analytics", icon: "pie" as const },
];

export default function BusinessLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Business" items={items}>
      {children}
    </DashboardShell>
  );
}
