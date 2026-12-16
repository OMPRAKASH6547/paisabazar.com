import { auth } from "@/auth";
import { jsonError } from "@/lib/api/http";
import type { Role } from "@/config/site";

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return { session: null, error: jsonError("Please sign in to continue.", 401) };
  }
  return { session, error: null };
}

export async function requireRole(roles: Role[]) {
  const { session, error } = await requireSession();
  if (error || !session) return { session: null, error: error ?? jsonError("Unauthorized", 401) };
  if (!roles.includes(session.user.role) && session.user.role !== "super_admin") {
    return { session: null, error: jsonError("You do not have access to this resource.", 403) };
  }
  return { session, error: null };
}
