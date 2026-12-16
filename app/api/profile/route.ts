import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireSession } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { profileSchema } from "@/lib/validations/auth";
import { User } from "@/models/User";

export async function GET() {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  await dbConnect();
  const user = await User.findById(session.user.id).select("-passwordHash");
  return jsonSuccess({ user });
}

export async function PATCH(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  const parsed = profileSchema.safeParse(await request.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid profile");
  await dbConnect();
  const user = await User.findByIdAndUpdate(session.user.id, parsed.data, { new: true }).select(
    "-passwordHash",
  );
  return jsonSuccess({ user });
}
