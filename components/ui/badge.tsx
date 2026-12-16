import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
  {
    variants: {
      variant: {
        navy: "bg-navy text-white",
        emerald: "bg-emerald-soft text-emerald-dark",
        gold: "bg-gold/15 text-navy",
        outline: "border border-line text-muted",
        danger: "bg-red-50 text-danger",
      },
    },
    defaultVariants: { variant: "emerald" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
