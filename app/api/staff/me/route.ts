import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { Staff } from "@/models/Staff";

export async function GET() {
  const { session, error } = await requireRole(["staff", "branch_manager"]);
  if (error || !session) return error;
  await dbConnect();
  const staff = await Staff.findOne({ user: session.user.id, status: "active" }).populate("branches");
  return jsonSuccess({ staff });
}
