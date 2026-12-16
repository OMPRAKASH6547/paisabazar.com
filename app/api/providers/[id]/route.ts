import { jsonError, jsonSuccess } from "@/lib/api/http";
import { dbConnect } from "@/lib/db/connect";
import { publicPoint } from "@/lib/geospatial";
import { Branch } from "@/models/Branch";
import { Provider } from "@/models/Provider";
import { Review } from "@/models/Review";
import { Subscription } from "@/models/Subscription";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  await dbConnect();
  const provider = await Provider.findById(id);
  if (!provider || provider.status !== "active") return jsonError("Provider not found", 404);

  const subscription = await Subscription.findOne({
    provider: provider._id,
    status: "active",
    endDate: { $gt: new Date() },
  });
  if (!subscription) return jsonError("Provider is not currently listed.", 404);

  const branches = await Branch.find({ provider: provider._id, status: "active" });
  const reviews = await Review.find({ provider: provider._id }).sort({ createdAt: -1 }).limit(10);

  return jsonSuccess({
    provider: {
      id: String(provider._id),
      name: provider.displayName,
      type: provider.type,
      rating: provider.ratingAverage,
      reviewCount: provider.reviewCount,
      services: provider.services,
    },
    branches: branches.map((branch) => {
      const [lng, lat] = branch.location.coordinates;
      const pub = publicPoint(lng, lat);
      const isBusiness = branch.kind === "business";
      return {
        id: String(branch._id),
        name: isBusiness ? branch.name : undefined,
        area: isBusiness
          ? branch.address.full
          : [branch.address.city, branch.address.state].filter(Boolean).join(", "),
        city: branch.address.city,
        state: branch.address.state,
        cashAvailable: branch.cashAvailable,
        digitalAvailable: branch.digitalAvailable,
        minAmount: branch.minAmount,
        maxAmount: branch.maxAmount,
        pickup: branch.pickup,
        delivery: branch.delivery,
        availabilityStatus: branch.availabilityStatus,
        publicLatitude: pub.latitude,
        publicLongitude: pub.longitude,
      };
    }),
    reviews,
  });
}
