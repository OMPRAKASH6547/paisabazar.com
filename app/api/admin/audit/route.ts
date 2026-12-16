import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { AuditLog } from "@/models/AuditLog";

export async function GET() {
  const { error } = await requireRole(["super_admin"]);
  if (error) return error;
  await dbConnect();
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(200).populate("actor");
  return jsonSuccess({ logs });
}
