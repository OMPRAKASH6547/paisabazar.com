import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { writeAudit } from "@/lib/services/audit";
import { notify } from "@/lib/services/notifications";
import { Branch } from "@/models/Branch";
import { Provider } from "@/models/Provider";
import { Staff } from "@/models/Staff";
import { User } from "@/models/User";
import bcrypt from "bcryptjs";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  role: z.enum(["manager", "staff"]),
  branchIds: z.array(z.string()).min(1),
  password: z.string().min(8),
});

export async function GET() {
  const { session, error } = await requireRole(["business_provider"]);
  if (error || !session) return error;
  await dbConnect();
  const provider = await Provider.findOne({ user: session.user.id });
  if (!provider?.business) return jsonSuccess({ staff: [] });
  const staff = await Staff.find({ business: provider.business }).populate("user").populate("branches");
  return jsonSuccess({ staff });
}

export async function POST(request: Request) {
  const { session, error } = await requireRole(["business_provider"]);
  if (error || !session) return error;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid staff payload");

  await dbConnect();
  const provider = await Provider.findOne({ user: session.user.id, type: "business" });
  if (!provider?.business) return jsonError("Business profile required");

  const branches = await Branch.find({
    _id: { $in: parsed.data.branchIds },
    business: provider.business,
  });
  if (branches.length !== parsed.data.branchIds.length) {
    return jsonError("One or more branches are not part of your business.");
  }

  let user = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (!user) {
    user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      passwordHash: await bcrypt.hash(parsed.data.password, 12),
      role: parsed.data.role === "manager" ? "branch_manager" : "staff",
    });
  } else {
    user.role = parsed.data.role === "manager" ? "branch_manager" : "staff";
    await user.save();
  }

  const staff = await Staff.findOneAndUpdate(
    { user: user._id },
    {
      user: user._id,
      business: provider.business,
      provider: provider._id,
      branches: branches.map((b) => b._id),
      role: parsed.data.role,
      status: "active",
    },
    { upsert: true, new: true },
  );

  user.staffProfile = staff._id;
  user.business = provider.business;
  await user.save();

  if (parsed.data.role === "manager" && branches[0]) {
    branches[0].manager = user._id;
    await branches[0].save();
  }

  await notify({
    userId: String(user._id),
    title: "You were added as staff",
    body: "You can update availability only when you are physically near an assigned branch.",
    type: "system",
    link: "/staff",
  });
  await writeAudit({
    actor: session.user.id,
    action: "staff.assign",
    entityType: "Staff",
    entityId: String(staff._id),
  });

  return jsonSuccess({ staff }, 201);
}
