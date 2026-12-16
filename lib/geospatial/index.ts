import { siteConfig } from "@/config/site";

const EARTH_RADIUS_M = 6371000;

function toRad(value: number) {
  return (value * Math.PI) / 180;
}

export function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function metersToKm(meters: number) {
  return meters / 1000;
}

export function roundCoordinate(value: number, precision = siteConfig.publicCoordinatePrecision) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

export function publicPoint(longitude: number, latitude: number) {
  return {
    longitude: roundCoordinate(longitude),
    latitude: roundCoordinate(latitude),
  };
}

export function toGeoJson(longitude: number, latitude: number) {
  return {
    type: "Point" as const,
    coordinates: [longitude, latitude] as [number, number],
  };
}

export function coordsFromGeo(point?: { coordinates?: number[] } | null) {
  if (!point?.coordinates || point.coordinates.length < 2) return null;
  return { longitude: point.coordinates[0], latitude: point.coordinates[1] };
}
