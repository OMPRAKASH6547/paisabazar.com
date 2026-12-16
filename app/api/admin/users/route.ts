import { jsonSuccess } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { User } from "@/models/User";

export async function GET() {
  const { error } = await requireRole(["super_admin"]);
  if (error) return error;
  await dbConnect();
  const users = await User.find().select("-passwordHash").sort({ createdAt: -1 }).limit(300);
  return jsonSuccess({ users });
}
