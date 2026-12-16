import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireSession } from "@/lib/auth/session";
import { listPublicProviders, searchNearbyProviders } from "@/lib/services/search";
import { searchSchema } from "@/lib/validations/booking";
import { User } from "@/models/User";
import { dbConnect } from "@/lib/db/connect";

export async function GET() {
  const results = await listPublicProviders(40);
  return jsonSuccess({ results, count: results.length });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = searchSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid search");

  const results = await searchNearbyProviders(parsed.data);

  const { session } = await requireSession();
  if (session?.user?.id) {
    await dbConnect();
    await User.findByIdAndUpdate(session.user.id, {
      $push: {
        searchHistory: {
          $each: [
            {
              amount: parsed.data.amount,
              serviceType: parsed.data.serviceType,
              radiusKm: parsed.data.radiusKm,
              createdAt: new Date(),
            },
          ],
          $slice: -20,
        },
      },
    });
  }

  return jsonSuccess({ results, count: results.length });
}
