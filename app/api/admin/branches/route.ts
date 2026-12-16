import { jsonError, jsonSuccess, getClientMeta } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { writeAudit } from "@/lib/services/audit";
import { Branch } from "@/models/Branch";
import { z } from "zod";

const schema = z.object({
  branchId: z.string(),
  action: z.enum(["approve", "suspend", "reactivate", "approve_relocation"]),
});

export async function GET() {
  const { error } = await requireRole(["super_admin"]);
  if (error) return error;
  await dbConnect();
  const branches = await Branch.find().populate("provider").sort({ createdAt: -1 }).limit(200);
  return jsonSuccess({ branches });
}

export async function POST(request: Request) {
  const { session, error } = await requireRole(["super_admin"]);
  if (error || !session) return error;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Invalid branch action");
  await dbConnect();
  const branch = await Branch.findById(parsed.data.branchId);
  if (!branch) return jsonError("Branch not found", 404);

  if (parsed.data.action === "approve" || parsed.data.action === "reactivate") {
    branch.status = "active";
  }
  if (parsed.data.action === "suspend") {
    branch.status = "suspended";
    branch.availabilityStatus = "unavailable";
  }
  if (parsed.data.action === "approve_relocation" && branch.pendingLocation) {
    branch.location = branch.pendingLocation;
    if (branch.pendingAddress) branch.address = branch.pendingAddress;
    branch.pendingLocation = undefined;
    branch.pendingAddress = undefined;
    branch.status = "active";
    branch.availabilityStatus = "unavailable";
  }
  await branch.save();
  await writeAudit({
    actor: session.user.id,
    action: `admin.branch.${parsed.data.action}`,
    entityType: "Branch",
    entityId: String(branch._id),
    ...getClientMeta(request),
  });
  return jsonSuccess({ branch });
}
