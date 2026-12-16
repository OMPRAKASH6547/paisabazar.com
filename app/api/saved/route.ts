import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireSession } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { User } from "@/models/User";
import { z } from "zod";

const schema = z.object({ providerId: z.string() });

export async function GET() {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  await dbConnect();
  const user = await User.findById(session.user.id).populate("savedProviders");
  return jsonSuccess({ saved: user?.savedProviders ?? [] });
}

export async function POST(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Provider id required");
  await dbConnect();
  await User.findByIdAndUpdate(session.user.id, {
    $addToSet: { savedProviders: parsed.data.providerId },
  });
  return jsonSuccess({ saved: true });
}
