import { dbConnect } from "@/lib/db/connect";
import { AuditLog } from "@/models/AuditLog";

export async function writeAudit(input: {
  actor?: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
}) {
  await dbConnect();
  await AuditLog.create({
    actor: input.actor || undefined,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    metadata: input.metadata,
    ip: input.ip,
    userAgent: input.userAgent,
  });
}
