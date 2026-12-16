"use client";

import { useCallback, useState } from "react";
import type { LocationFix } from "@/types";

type GeoState = {
  status: "idle" | "prompting" | "granted" | "denied" | "unavailable" | "error";
  fix: LocationFix | null;
  error?: string;
};

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({ status: "idle", fix: null });

  const request = useCallback(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setState({
        status: "unavailable",
        fix: null,
        error: "Geolocation is not available in this browser.",
      });
      return;
    }

    setState((prev) => ({ ...prev, status: "prompting" }));
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          status: "granted",
          fix: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            capturedAt: new Date().toISOString(),
          },
        });
      },
      (error) => {
        setState({
          status: error.code === error.PERMISSION_DENIED ? "denied" : "error",
          fix: null,
          error:
            error.code === error.PERMISSION_DENIED
              ? "Location permission was denied. You can search or drop a pin instead."
              : error.message,
        });
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  }, []);

  return { ...state, request };
}
