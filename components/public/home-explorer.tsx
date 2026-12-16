"use client";

import { MapView } from "@/components/location/map-view";
import { ProviderCard } from "@/components/public/provider-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";
import { useGeolocation } from "@/hooks/use-geolocation";
import { formatKm } from "@/lib/utils";
import type { PublicProviderCard } from "@/types";
import { LocateFixed, Map as MapIcon, Search, List } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

export function HomeExplorer() {
  const geo = useGeolocation();
  const router = useRouter();
  const [amount, setAmount] = useState("2000");
  const [serviceType, setServiceType] = useState<"cash" | "online" | "both">("both");
  const [radiusKm, setRadiusKm] = useState("5");
  const [fulfillment, setFulfillment] = useState<"any" | "pickup" | "delivery">("any");
  const [providerKind, setProviderKind] = useState<"any" | "individual" | "business">("any");
  const [results, setResults] = useState<PublicProviderCard[]>([]);
  const [view, setView] = useState<"list" | "map">("list");
  const [loading, setLoading] = useState(false);
  const [label, setLabel] = useState("Location not set yet");

  const center = useMemo(
    () =>
      geo.fix
        ? { lat: geo.fix.latitude, lng: geo.fix.longitude }
        : { lat: 22.9734, lng: 78.6569 },
    [geo.fix],
  );

  async function runSearch(fix = geo.fix) {
    if (!fix) {
      toast.message("Share your location or pick a place first.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: fix.latitude,
          longitude: fix.longitude,
          radiusKm: Number(radiusKm),
          amount: amount ? Number(amount) : undefined,
          serviceType,
          fulfillment,
          providerKind,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      if (json.data.results?.length) {
        setResults(json.data.results);
      } else {
        toast.message("No providers in that radius. Showing all active listings.");
        await loadDirectory();
        return;
      }
      const reverse = await fetch("/api/location/reverse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude: fix.latitude, longitude: fix.longitude }),
      }).then((r) => r.json());
      if (reverse.success) {
        setLabel(
          [reverse.data.city, reverse.data.state].filter(Boolean).join(", ") ||
            reverse.data.fullAddress,
        );
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  function detectAndSearch() {
    geo.request();
  }

  async function loadDirectory() {
    setLoading(true);
    try {
      const res = await fetch("/api/search");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setResults(json.data.results ?? []);
      setLabel("Showing active providers across India");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load providers");
    } finally {
      setLoading(false);
    }
  }

  const searchedFix = useRef<string | null>(null);
  useEffect(() => {
    void loadDirectory();
  }, []);
  useEffect(() => {
    if (!geo.fix) return;
    const key = `${geo.fix.latitude.toFixed(5)},${geo.fix.longitude.toFixed(5)}`;
    if (searchedFix.current === key) return;
    searchedFix.current = key;
    void runSearch(geo.fix);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.fix]);

  return (
    <div>
      <section className="mp-navy-grid relative overflow-hidden px-4 py-16 text-white md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald">
              {siteConfig.tagline}
            </p>
            <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Find Cash or Digital Availability Near You.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-white/70 md:text-base">
              Discover nearby people and businesses who can help with cash or digital availability.
              MyPaisa is a booking marketplace — not a wallet, not a bank, and it never holds your money.
            </p>
          </div>
          <div className="rounded-[1.6rem] border border-white/10 bg-white p-4 text-navy shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold">Search nearby</p>
              <button
                onClick={detectAndSearch}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald"
              >
                <LocateFixed className="h-3.5 w-3.5" /> Detect location
              </button>
            </div>
            <p className="mb-3 text-xs text-muted">{label}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount in ₹"
              />
              <Input
                type="number"
                min={1}
                max={25}
                value={radiusKm}
                onChange={(e) => setRadiusKm(e.target.value)}
                placeholder="Distance km"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {(["both", "cash", "online"] as const).map((item) => (
                <button
                  key={item}
                  onClick={() => setServiceType(item)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                    serviceType === item ? "bg-navy text-white" : "bg-surface text-muted"
                  }`}
                >
                  {item === "both" ? "Both" : item === "cash" ? "Cash available" : "Online available"}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <select
                className="h-11 rounded-xl border border-line px-3 text-sm"
                value={fulfillment}
                onChange={(e) => setFulfillment(e.target.value as typeof fulfillment)}
              >
                <option value="any">Pickup or delivery</option>
                <option value="pickup">Pickup</option>
                <option value="delivery">Delivery</option>
              </select>
              <select
                className="h-11 rounded-xl border border-line px-3 text-sm"
                value={providerKind}
                onChange={(e) => setProviderKind(e.target.value as typeof providerKind)}
              >
                <option value="any">Individual / Business</option>
                <option value="individual">Individual</option>
                <option value="business">Business</option>
              </select>
            </div>
            <Button
              className="mt-4 w-full"
              variant="emerald"
              onClick={() => void runSearch()}
              disabled={loading}
            >
              <Search className="h-4 w-4" />
              {loading ? "Searching…" : "Find availability"}
            </Button>
            {geo.error ? <p className="mt-2 text-xs text-danger">{geo.error}</p> : null}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-navy">
              {geo.fix ? "Nearby providers" : "Available providers"}
            </h2>
            <p className="text-sm text-muted">
              {results.length
                ? `${results.length} eligible, active listings`
                : loading
                  ? "Loading providers…"
                  : "Share location or wait for listings to load."}
            </p>
          </div>
          <div className="flex rounded-full bg-emerald-soft p-1">
            <button
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${view === "list" ? "bg-white text-navy" : "text-muted"}`}
              onClick={() => setView("list")}
            >
              <List className="mr-1 inline h-3.5 w-3.5" /> List
            </button>
            <button
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${view === "map" ? "bg-white text-navy" : "text-muted"}`}
              onClick={() => setView("map")}
            >
              <MapIcon className="mr-1 inline h-3.5 w-3.5" /> Map
            </button>
          </div>
        </div>
        {view === "map" ? (
          <MapView
            center={center}
            zoom={geo.fix ? 13 : 5}
            markers={results.map((item) => ({
              id: item.branchId,
              lat: item.publicLatitude,
              lng: item.publicLongitude,
              label: `${item.name} · ${formatKm(item.distanceKm)}`,
            }))}
            className="mb-6 h-[420px] overflow-hidden rounded-[1.4rem] border border-line"
          />
        ) : null}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((provider) => (
            <ProviderCard
              key={provider.branchId}
              provider={provider}
              onBook={() => router.push(`/providers/${provider.id}?branch=${provider.branchId}`)}
            />
          ))}
        </div>
        {!results.length ? (
          <div className="mp-card mt-4 p-8 text-center">
            <p className="font-semibold text-navy">No eligible providers in this radius yet.</p>
            <p className="mt-2 text-sm text-muted">
              Only active, authorized providers with a live subscription appear here. Widen the distance or
              become a provider.
            </p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
