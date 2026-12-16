import { jsonError, jsonSuccess, getClientMeta } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { toGeoJson } from "@/lib/geospatial";
import { writeAudit } from "@/lib/services/audit";
import { branchSchema } from "@/lib/validations/provider";
import { AvailabilityLog } from "@/models/AvailabilityLog";
import { Branch } from "@/models/Branch";
import { LocationVerificationLog } from "@/models/LocationVerificationLog";
import { Provider } from "@/models/Provider";
import { Staff } from "@/models/Staff";

async function canManageBranch(userId: string, role: string, branchId: string) {
  const branch = await Branch.findById(branchId);
  if (!branch) return { branch: null, allowed: false };
  if (role === "super_admin") return { branch, allowed: true };
  const provider = await Provider.findOne({ user: userId });
  if (provider && String(branch.provider) === String(provider._id)) {
    return { branch, allowed: true };
  }
  const staff = await Staff.findOne({ user: userId, branches: branch._id, status: "active" });
  return { branch, allowed: Boolean(staff) };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireRole([
    "business_provider",
    "individual_provider",
    "branch_manager",
    "staff",
  ]);
  if (error || !session) return error;
  const { id } = await context.params;
  await dbConnect();
  const { branch, allowed } = await canManageBranch(session.user.id, session.user.role, id);
  if (!branch || !allowed) return jsonError("Branch not found", 404);

  const [availabilityLogs, locationLogs] = await Promise.all([
    AvailabilityLog.find({ branch: branch._id }).sort({ createdAt: -1 }).limit(20),
    LocationVerificationLog.find({ branch: branch._id }).sort({ createdAt: -1 }).limit(20),
  ]);

  return jsonSuccess({ branch, availabilityLogs, locationLogs });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireRole(["business_provider", "individual_provider"]);
  if (error || !session) return error;
  const { id } = await context.params;
  const parsed = branchSchema.partial().safeParse(await request.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid update");

  await dbConnect();
  const { branch, allowed } = await canManageBranch(session.user.id, session.user.role, id);
  if (!branch || !allowed) return jsonError("Branch not found", 404);

  const data = parsed.data;
  if (data.name) branch.name = data.name;
  if (data.pickup !== undefined) branch.pickup = data.pickup;
  if (data.delivery !== undefined) branch.delivery = data.delivery;

  if (data.location && data.address) {
    branch.pendingLocation = toGeoJson(data.location.longitude, data.location.latitude);
    branch.pendingAddress = data.address;
    branch.status = "relocation_pending";
    branch.locationChangeReason =
      "Registered location change requires admin approval so availability geofences cannot be silently bypassed.";
  }

  await branch.save();
  await writeAudit({
    actor: session.user.id,
    action: "branch.update",
    entityType: "Branch",
    entityId: String(branch._id),
    metadata: { relocation: Boolean(data.location) },
    ...getClientMeta(request),
  });

  return jsonSuccess({ branch });
}
