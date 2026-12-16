export interface ReverseGeocodeResult {
  fullAddress: string;
  line1?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export interface PlaceSuggestion {
  label: string;
  latitude: number;
  longitude: number;
}

const NOMINATIM_HEADERS = {
  Accept: "application/json",
  "User-Agent": "MyPaisa.com/1.0 (local-development; contact oscar.d@example.net)",
};

export async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<ReverseGeocodeResult> {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("lat", String(latitude));
  url.searchParams.set("lon", String(longitude));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");

  const response = await fetch(url, { headers: NOMINATIM_HEADERS, cache: "no-store" });
  if (!response.ok) {
    throw new Error("Unable to resolve address from coordinates.");
  }

  const data = (await response.json()) as {
    display_name?: string;
    address?: Record<string, string>;
  };
  const address = data.address ?? {};

  return {
    fullAddress: data.display_name ?? `${latitude}, ${longitude}`,
    line1: [address.house_number, address.road].filter(Boolean).join(" "),
    city:
      address.city ||
      address.town ||
      address.village ||
      address.suburb ||
      address.county,
    state: address.state,
    postalCode: address.postcode,
    country: address.country ?? "India",
    latitude,
    longitude,
  };
}

export async function searchPlaces(query: string): Promise<PlaceSuggestion[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "6");
  url.searchParams.set("countrycodes", "in");

  const response = await fetch(url, { headers: NOMINATIM_HEADERS, cache: "no-store" });
  if (!response.ok) {
    throw new Error("Address search is temporarily unavailable.");
  }

  const data = (await response.json()) as Array<{
    display_name: string;
    lat: string;
    lon: string;
  }>;

  return data.map((item) => ({
    label: item.display_name,
    latitude: Number(item.lat),
    longitude: Number(item.lon),
  }));
}
