"use client";

import dynamic from "next/dynamic";
import type { MapMarker } from "@/components/location/map-canvas";

const MapCanvas = dynamic(() => import("./map-canvas").then((mod) => mod.MapCanvas), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-[1.1rem] bg-line/60" />,
});

export function MapView({
  center,
  markers,
  onSelect,
  zoom,
  className,
}: {
  center: { lat: number; lng: number };
  markers?: MapMarker[];
  onSelect?: (lat: number, lng: number) => void;
  zoom?: number;
  className?: string;
}) {
  return (
    <div className={className ?? "h-[360px] overflow-hidden rounded-[1.1rem] border border-line"}>
      <MapCanvas center={center} markers={markers} onSelect={onSelect} zoom={zoom} />
    </div>
  );
}
