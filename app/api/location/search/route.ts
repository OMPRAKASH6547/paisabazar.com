import { jsonError, jsonSuccess } from "@/lib/api/http";
import { searchPlaces } from "@/lib/location/geocode";
import { clientKey, rateLimit } from "@/lib/utils/rate-limit";

export async function GET(request: Request) {
  const limited = rateLimit(clientKey(request, "place-search"), 30);
  if (!limited.ok) return jsonError("Address search rate limit reached.", 429);

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  if (!q || q.length < 3) return jsonError("Enter at least 3 characters.");

  try {
    const results = await searchPlaces(q);
    return jsonSuccess(results);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Address search failed", 502);
  }
}
