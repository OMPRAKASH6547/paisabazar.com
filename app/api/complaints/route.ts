import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireSession } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { Complaint } from "@/models/Complaint";
import { z } from "zod";

const schema = z.object({
  subject: z.string().min(4).max(160),
  description: z.string().min(10).max(2000),
  bookingId: z.string().optional(),
  providerId: z.string().optional(),
});

export async function GET() {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  await dbConnect();
  const filter = session.user.role === "super_admin" ? {} : { user: session.user.id };
  const complaints = await Complaint.find(filter).sort({ createdAt: -1 }).limit(100);
  return jsonSuccess({ complaints });
}

export async function POST(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid complaint");
  await dbConnect();
  const complaint = await Complaint.create({
    user: session.user.id,
    subject: parsed.data.subject,
    description: parsed.data.description,
    booking: parsed.data.bookingId,
    provider: parsed.data.providerId,
  });
  return jsonSuccess({ complaint }, 201);
}
