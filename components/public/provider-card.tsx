import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatInr, formatKm } from "@/lib/utils";
import type { PublicProviderCard } from "@/types";
import { Banknote, MapPin, Smartphone, Star } from "lucide-react";
import Link from "next/link";

export function ProviderCard({
  provider,
  onBook,
}: {
  provider: PublicProviderCard;
  onBook?: (provider: PublicProviderCard) => void;
}) {
  return (
    <article className="mp-card p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-navy">{provider.name}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted">
            <MapPin className="h-3.5 w-3.5" />
            {provider.branchName ? `${provider.branchName} · ` : ""}
            {provider.area}
            {provider.distanceKm > 0 ? ` · ${formatKm(provider.distanceKm)}` : ""}
          </p>
        </div>
        <Badge variant={provider.kind === "business" ? "navy" : "emerald"}>
          {provider.kind === "business" ? "Business" : "Individual"}
        </Badge>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {provider.cashAvailable ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2 py-1 text-[11px] font-semibold text-emerald-dark">
            <Banknote className="h-3 w-3" /> Cash
          </span>
        ) : null}
        {provider.digitalAvailable ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-navy/5 px-2 py-1 text-[11px] font-semibold text-navy">
            <Smartphone className="h-3 w-3" /> Online
          </span>
        ) : null}
        {provider.pickup ? <Badge variant="outline">Pickup</Badge> : null}
        {provider.delivery ? <Badge variant="outline">Delivery</Badge> : null}
      </div>
      <div className="mt-3 flex items-center justify-between text-sm">
        <p className="text-muted">
          {formatInr(provider.minAmount)} – {formatInr(provider.maxAmount)}
        </p>
        {provider.reviewCount ? (
          <p className="flex items-center gap-1 text-xs text-navy">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" />
            {provider.rating?.toFixed(1)} ({provider.reviewCount})
          </p>
        ) : (
          <p className="text-xs text-muted">New on MyPaisa</p>
        )}
      </div>
      <div className="mt-4 flex gap-2">
        <Button asChild variant="outline" size="sm" className="flex-1">
          <Link href={`/providers/${provider.id}`}>Details</Link>
        </Button>
        <Button size="sm" variant="emerald" className="flex-1" onClick={() => onBook?.(provider)}>
          Book
        </Button>
      </div>
    </article>
  );
}
