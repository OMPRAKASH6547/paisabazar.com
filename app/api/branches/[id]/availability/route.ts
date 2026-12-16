import { jsonError, jsonSuccess, getClientMeta } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { verifyBranchPresence } from "@/lib/services/geofence";
import { writeAudit } from "@/lib/services/audit";
import { availabilitySchema } from "@/lib/validations/provider";
import { AvailabilityLog } from "@/models/AvailabilityLog";
import { Branch } from "@/models/Branch";
import { Provider } from "@/models/Provider";
import { Staff } from "@/models/Staff";
import { clientKey, rateLimit } from "@/lib/utils/rate-limit";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const limited = rateLimit(clientKey(request, "availability"), 12);
  if (!limited.ok) return jsonError("Too many availability updates. Please wait and retry.", 429);

  const { session, error } = await requireRole([
    "business_provider",
    "individual_provider",
    "branch_manager",
    "staff",
  ]);
  if (error || !session) return error;
  const { id } = await context.params;
  const parsed = availabilitySchema.safeParse(await request.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid availability payload");

  await dbConnect();
  const branch = await Branch.findById(id);
  if (!branch) return jsonError("Branch not found", 404);
  if (branch.status !== "active") {
    return jsonError("This branch is not active. Availability cannot be updated.", 403);
  }

  const provider = await Provider.findOne({ user: session.user.id });
  const staff = await Staff.findOne({
    user: session.user.id,
    branches: branch._id,
    status: "active",
  });
  const owns = provider && String(branch.provider) === String(provider._id);
  if (!owns && !staff && session.user.role !== "super_admin") {
    return jsonError("You are not assigned to this branch.", 403);
  }

  const check = await verifyBranchPresence({
    userId: session.user.id,
    branchId: id,
    location: {
      ...parsed.data.location,
      capturedAt: parsed.data.location.capturedAt ?? new Date().toISOString(),
    },
    ...getClientMeta(request),
  });

  if (!check.allowed) {
    return jsonError(check.message, 403, check.result);
  }

  const previous = {
    cashAvailable: branch.cashAvailable,
    digitalAvailable: branch.digitalAvailable,
    minAmount: branch.minAmount,
    maxAmount: branch.maxAmount,
    availabilityStatus: branch.availabilityStatus,
  };

  branch.cashAvailable = parsed.data.cashAvailable;
  branch.digitalAvailable = parsed.data.digitalAvailable;
  branch.minAmount = parsed.data.minAmount;
  branch.maxAmount = parsed.data.maxAmount;
  branch.availabilityStatus = parsed.data.availabilityStatus;
  branch.lastAvailabilityAt = new Date();
  branch.lastVerifiedAt = new Date();
  await branch.save();

  await AvailabilityLog.create({
    user: session.user.id,
    branch: branch._id,
    previous,
    next: {
      cashAvailable: branch.cashAvailable,
      digitalAvailable: branch.digitalAvailable,
      minAmount: branch.minAmount,
      maxAmount: branch.maxAmount,
      availabilityStatus: branch.availabilityStatus,
    },
    gps: {
      type: "Point",
      coordinates: [parsed.data.location.longitude, parsed.data.location.latitude],
    },
    distanceMeters: check.distanceMeters,
    verificationResult: check.result,
  });

  await writeAudit({
    actor: session.user.id,
    action: "branch.availability.update",
    entityType: "Branch",
    entityId: String(branch._id),
    metadata: { distanceMeters: check.distanceMeters, result: check.result },
    ...getClientMeta(request),
  });

  return jsonSuccess({
    branch,
    verification: check,
    disclaimer:
      "GPS can be spoofed. This check is a safeguard, not proof of identity. Additional audit and rate-limit controls apply.",
  });
}
