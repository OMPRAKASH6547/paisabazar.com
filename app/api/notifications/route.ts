import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireSession } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { Notification } from "@/models/Notification";

export async function GET() {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  await dbConnect();
  const notifications = await Notification.find({ user: session.user.id })
    .sort({ createdAt: -1 })
    .limit(50);
  return jsonSuccess({ notifications });
}

export async function PATCH(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  const { id } = (await request.json()) as { id?: string };
  await dbConnect();
  if (id) {
    await Notification.findOneAndUpdate({ _id: id, user: session.user.id }, { read: true });
  } else {
    await Notification.updateMany({ user: session.user.id }, { read: true });
  }
  return jsonSuccess({ ok: true });
}
