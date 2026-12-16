"use client";

import { Logo } from "@/components/layout/logo";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  Bookmark,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  Clock,
  CreditCard,
  Flag,
  History,
  Home,
  LogOut,
  MapPinned,
  PieChart,
  Search,
  Settings,
  Shield,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";

const icons = {
  activity: Activity,
  bell: Bell,
  bookmark: Bookmark,
  building: Building2,
  calendar: CalendarCheck,
  clipboard: ClipboardCheck,
  clock: Clock,
  creditCard: CreditCard,
  flag: Flag,
  history: History,
  home: Home,
  map: MapPinned,
  pie: PieChart,
  search: Search,
  settings: Settings,
  shield: Shield,
  userPlus: UserPlus,
  users: Users,
} satisfies Record<string, LucideIcon>;

export type NavIcon = keyof typeof icons;

export interface NavItem {
  href: string;
  label: string;
  icon: NavIcon;
}

export function DashboardShell({
  title,
  items,
  children,
}: {
  title: string;
  items: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data } = useSession();

  return (
    <div className="min-h-screen bg-surface">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-navy-deep p-4 text-white lg:flex lg:flex-col">
        <Logo light href="/" />
        <p className="mt-6 mb-2 px-2 text-[11px] uppercase tracking-[0.18em] text-white/40">{title}</p>
        <nav className="flex flex-1 flex-col gap-1">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = icons[item.icon] ?? Home;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/70 hover:bg-white/10 hover:text-white",
                  active && "bg-emerald text-white",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/70 hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur">
          <p className="font-semibold text-navy lg:hidden">MyPaisa</p>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-navy">{data?.user?.name}</p>
              <p className="text-xs capitalize text-muted">{data?.user?.role?.replaceAll("_", " ")}</p>
            </div>
            <Avatar name={data?.user?.name} src={data?.user?.image} />
          </div>
        </header>
        <div className="flex gap-2 overflow-x-auto border-b border-line bg-white px-3 py-2 lg:hidden">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-muted",
                pathname === item.href && "bg-navy text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <main className="mx-auto max-w-6xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
