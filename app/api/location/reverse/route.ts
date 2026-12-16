import { jsonError, jsonSuccess } from "@/lib/api/http";
import { reverseGeocode } from "@/lib/location/geocode";
import { clientKey, rateLimit } from "@/lib/utils/rate-limit";
import { z } from "zod";

const schema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export async function POST(request: Request) {
  const limited = rateLimit(clientKey(request, "reverse"), 30);
  if (!limited.ok) return jsonError("Location lookup rate limit reached.", 429);

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Valid latitude and longitude are required.");

  try {
    const result = await reverseGeocode(parsed.data.latitude, parsed.data.longitude);
    return jsonSuccess(result);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Reverse geocoding failed", 502);
  }
}
