import { jsonError, jsonSuccess, getClientMeta } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { toGeoJson } from "@/lib/geospatial";
import { writeAudit } from "@/lib/services/audit";
import { branchSchema } from "@/lib/validations/provider";
import { Branch } from "@/models/Branch";
import { Provider } from "@/models/Provider";

export async function GET() {
  const { session, error } = await requireRole([
    "business_provider",
    "individual_provider",
    "branch_manager",
    "staff",
  ]);
  if (error || !session) return error;
  await dbConnect();

  if (session.user.role === "super_admin") {
    const branches = await Branch.find().sort({ createdAt: -1 });
    return jsonSuccess({ branches });
  }

  const provider = await Provider.findOne({
    $or: [{ user: session.user.id }, { _id: session.user.providerId }],
  });
  if (provider) {
    const branches = await Branch.find({ provider: provider._id }).sort({ createdAt: -1 });
    return jsonSuccess({ branches });
  }

  const { Staff } = await import("@/models/Staff");
  const staff = await Staff.findOne({ user: session.user.id, status: "active" });
  const branches = await Branch.find({
    _id: { $in: staff?.branches ?? [] },
  }).sort({ createdAt: -1 });
  return jsonSuccess({ branches });
}

export async function POST(request: Request) {
  const { session, error } = await requireRole(["business_provider"]);
  if (error || !session) return error;

  const parsed = branchSchema.safeParse(await request.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid branch");

  await dbConnect();
  const provider = await Provider.findOne({ user: session.user.id, type: "business" });
  if (!provider?.business) return jsonError("Business profile not found.", 404);

  const data = parsed.data;
  const branch = await Branch.create({
    provider: provider._id,
    business: provider.business,
    kind: "business",
    name: data.name,
    address: data.address,
    location: toGeoJson(data.location.longitude, data.location.latitude),
    cashAvailable: data.cashAvailable,
    digitalAvailable: data.digitalAvailable,
    minAmount: data.minAmount,
    maxAmount: data.maxAmount,
    pickup: data.pickup,
    delivery: data.delivery,
    status: "pending",
    availabilityStatus: "unavailable",
  });

  await writeAudit({
    actor: session.user.id,
    action: "branch.create",
    entityType: "Branch",
    entityId: String(branch._id),
    metadata: {
      note: "Branch can be registered from any location; availability still requires on-site geofence.",
    },
    ...getClientMeta(request),
  });

  return jsonSuccess({ branch }, 201);
}
