import { jsonError, jsonSuccess } from "@/lib/api/http";
import { dbConnect } from "@/lib/db/connect";
import { clientKey, rateLimit } from "@/lib/utils/rate-limit";
import { registerSchema } from "@/lib/validations/auth";
import { User } from "@/models/User";
import { writeAudit } from "@/lib/services/audit";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  const limited = rateLimit(clientKey(request, "register"), 8, 10 * 60_000);
  if (!limited.ok) return jsonError("Too many registration attempts. Try again later.", 429);

  const body = await request.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid input");

  await dbConnect();
  const exists = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (exists) return jsonError("An account with this email already exists.", 409);

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await User.create({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    phone: parsed.data.phone,
    passwordHash,
    role: "customer",
    consents: {
      terms: parsed.data.terms,
      privacy: parsed.data.privacy,
      acceptedAt: new Date(),
    },
  });

  await writeAudit({
    actor: String(user._id),
    action: "user.register",
    entityType: "User",
    entityId: String(user._id),
  });

  return jsonSuccess({ id: String(user._id), email: user.email }, 201);
}
