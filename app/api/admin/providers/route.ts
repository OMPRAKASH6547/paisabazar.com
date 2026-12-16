import { jsonError, jsonSuccess, getClientMeta } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { writeAudit } from "@/lib/services/audit";
import { notify } from "@/lib/services/notifications";
import { Branch } from "@/models/Branch";
import { Provider } from "@/models/Provider";
import { User } from "@/models/User";
import { z } from "zod";

const actionSchema = z.object({
  providerId: z.string(),
  action: z.enum([
    "approve",
    "reject",
    "suspend",
    "reactivate",
    "verify_identity",
    "authorize",
  ]),
  reason: z.string().max(500).optional(),
});

export async function GET() {
  const { error } = await requireRole(["super_admin"]);
  if (error) return error;
  await dbConnect();
  const providers = await Provider.find()
    .populate("user")
    .populate("business")
    .sort({ createdAt: -1 })
    .limit(200);
  return jsonSuccess({ providers });
}

export async function POST(request: Request) {
  const { session, error } = await requireRole(["super_admin"]);
  if (error || !session) return error;
  const parsed = actionSchema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Invalid admin action");

  await dbConnect();
  const provider = await Provider.findById(parsed.data.providerId);
  if (!provider) return jsonError("Provider not found", 404);

  const user = await User.findById(provider.user);
  if (!user) return jsonError("Linked user missing", 404);

  switch (parsed.data.action) {
    case "verify_identity":
      provider.status = "identity_verified";
      provider.identityVerifiedAt = new Date();
      break;
    case "authorize":
      provider.status = "authorization_pending";
      break;
    case "approve":
      provider.status = "approved";
      provider.approvedAt = new Date();
      user.role = provider.type === "business" ? "business_provider" : "individual_provider";
      user.provider = provider._id;
      await Branch.updateMany({ provider: provider._id, status: "pending" }, { status: "active" });
      break;
    case "reject":
      provider.status = "rejected";
      provider.rejectionReason = parsed.data.reason;
      break;
    case "suspend":
      provider.status = "suspended";
      await Branch.updateMany({ provider: provider._id }, { availabilityStatus: "unavailable" });
      break;
    case "reactivate":
      provider.status = "active";
      break;
  }

  if (parsed.data.action === "approve") {
    provider.status = "active";
    provider.authorizedAt = new Date();
  }

  await provider.save();
  await user.save();
  await writeAudit({
    actor: session.user.id,
    action: `admin.provider.${parsed.data.action}`,
    entityType: "Provider",
    entityId: String(provider._id),
    metadata: { reason: parsed.data.reason },
    ...getClientMeta(request),
  });
  await notify({
    userId: String(user._id),
    title: "Provider application update",
    body: `Your provider status is now ${provider.status.replaceAll("_", " ")}.`,
    type: "admin",
    link: "/provider",
  });

  return jsonSuccess({ provider, userRole: user.role });
}
