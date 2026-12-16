import { jsonError, jsonSuccess, getClientMeta } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { writeAudit } from "@/lib/services/audit";
import { getSystemSettings } from "@/models/SystemSettings";
import { z } from "zod";

const schema = z.object({
  geofenceRadiusMeters: z.number().min(25).max(2000).optional(),
  gpsMinAccuracyMeters: z.number().min(10).max(500).optional(),
  individualPlanPriceInr: z.number().min(0).optional(),
  businessPlanPriceInr: z.number().min(0).optional(),
  searchDefaultRadiusKm: z.number().min(1).max(25).optional(),
});

export async function GET() {
  const { error } = await requireRole(["super_admin"]);
  if (error) return error;
  await dbConnect();
  const settings = await getSystemSettings();
  return jsonSuccess({ settings });
}

export async function PATCH(request: Request) {
  const { session, error } = await requireRole(["super_admin"]);
  if (error || !session) return error;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Invalid settings");

  await dbConnect();
  const settings = await getSystemSettings();
  Object.assign(settings, parsed.data);
  await settings.save();
  await writeAudit({
    actor: session.user.id,
    action: "admin.settings.update",
    entityType: "SystemSettings",
    entityId: String(settings._id),
    metadata: parsed.data,
    ...getClientMeta(request),
  });
  return jsonSuccess({ settings });
}
