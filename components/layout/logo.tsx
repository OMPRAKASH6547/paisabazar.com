import { cn } from "@/lib/utils";
import Link from "next/link";

export function Logo({
  className,
  light = false,
  href = "/",
}: {
  className?: string;
  light?: boolean;
  href?: string;
}) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald to-emerald-dark text-lg font-bold text-white shadow-sm",
          light && "from-white/20 to-emerald/80",
        )}
      >
        ₹
      </span>
      <span className="leading-tight">
        <span className={cn("block text-base font-bold tracking-tight", light ? "text-white" : "text-navy")}>
          MyPaisa
          <span className="text-emerald">.com</span>
        </span>
        <span className={cn("block text-[10px] font-medium tracking-wide", light ? "text-white/70" : "text-muted")}>
          Your money. Nearby.
        </span>
      </span>
    </Link>
  );
}
