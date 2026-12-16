import { jsonSuccess } from "@/lib/api/http";
import { isDatabaseConfigured } from "@/lib/db/connect";

export async function GET() {
  return jsonSuccess({
    ok: true,
    name: "MyPaisa.com",
    databaseConfigured: isDatabaseConfigured(),
    paymentGatewayConfigured: Boolean(process.env.PAYMENT_GATEWAY_KEY),
    panVerificationConfigured: Boolean(process.env.PAN_VERIFICATION_API_KEY),
  });
}
