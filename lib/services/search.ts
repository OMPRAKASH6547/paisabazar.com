import { publicPoint, metersToKm, haversineDistanceMeters } from "@/lib/geospatial";
import { dbConnect } from "@/lib/db/connect";
import { Branch } from "@/models/Branch";
import { Provider } from "@/models/Provider";
import { Subscription } from "@/models/Subscription";
import type { PublicProviderCard } from "@/types";

interface SearchInput {
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  amount?: number;
  serviceType?: "cash" | "online" | "both";
  fulfillment?: "pickup" | "delivery" | "any";
  providerKind?: "individual" | "business" | "any";
  limit?: number;
}

function serviceFilter(input: SearchInput) {
  const filter: Record<string, unknown> = {
    status: "active",
    availabilityStatus: "available",
  };
  if (input.serviceType === "cash") filter.cashAvailable = true;
  if (input.serviceType === "online") filter.digitalAvailable = true;
  if (input.serviceType === "both") {
    filter.cashAvailable = true;
    filter.digitalAvailable = true;
  }
  if (input.fulfillment === "pickup") filter.pickup = true;
  if (input.fulfillment === "delivery") filter.delivery = true;
  if (input.providerKind && input.providerKind !== "any") filter.kind = input.providerKind;
  if (input.amount) {
    filter.minAmount = { $lte: input.amount };
    filter.maxAmount = { $gte: input.amount };
  }
  if (
    typeof input.latitude === "number" &&
    typeof input.longitude === "number" &&
    input.radiusKm
  ) {
    filter.location = {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [input.longitude, input.latitude],
        },
        $maxDistance: input.radiusKm * 1000,
      },
    };
  }
  return filter;
}

export async function searchNearbyProviders(input: SearchInput): Promise<PublicProviderCard[]> {
  await dbConnect();
  const branches = await Branch.find(serviceFilter(input))
    .limit(input.limit ?? 50)
    .lean();
  const providerIds = branches.map((branch) => branch.provider);
  const [providers, subscriptions] = await Promise.all([
    Provider.find({
      _id: { $in: providerIds },
      status: "active",
    }).lean(),
    Subscription.find({
      provider: { $in: providerIds },
      status: "active",
      endDate: { $gt: new Date() },
    }).lean(),
  ]);

  const providerMap = new Map(providers.map((item) => [String(item._id), item]));
  const activeSubs = new Set(subscriptions.map((item) => String(item.provider)));
  const cards: PublicProviderCard[] = [];

  for (const branch of branches) {
    const provider = providerMap.get(String(branch.provider));
    if (!provider || !activeSubs.has(String(provider._id))) continue;

    const [lng, lat] = branch.location.coordinates;
    const distanceKm =
      typeof input.latitude === "number" && typeof input.longitude === "number"
        ? metersToKm(haversineDistanceMeters(input.latitude, input.longitude, lat, lng))
        : 0;
    const publicCoords = publicPoint(lng, lat);
    const isBusiness = branch.kind === "business";

    cards.push({
      id: String(provider._id),
      branchId: String(branch._id),
      name: provider.displayName,
      kind: provider.type,
      branchName: isBusiness ? branch.name : undefined,
      area: isBusiness
        ? branch.address.full ?? [branch.address.line1, branch.address.city].filter(Boolean).join(", ")
        : [branch.address.city, branch.address.state].filter(Boolean).join(", ") || "Approximate area",
      city: branch.address.city ?? undefined,
      state: branch.address.state ?? undefined,
      distanceKm,
      cashAvailable: Boolean(branch.cashAvailable),
      digitalAvailable: Boolean(branch.digitalAvailable),
      minAmount: branch.minAmount ?? 0,
      maxAmount: branch.maxAmount ?? 0,
      pickup: Boolean(branch.pickup),
      delivery: Boolean(branch.delivery),
      availabilityStatus: branch.availabilityStatus,
      rating: provider.ratingAverage,
      reviewCount: provider.reviewCount,
      publicLatitude: publicCoords.latitude,
      publicLongitude: publicCoords.longitude,
    });
  }

  return cards.sort((a, b) => {
    if (a.distanceKm && b.distanceKm) return a.distanceKm - b.distanceKm;
    return a.name.localeCompare(b.name);
  });
}

export function listPublicProviders(limit = 40) {
  return searchNearbyProviders({
    fulfillment: "any",
    providerKind: "any",
    limit,
  });
}
