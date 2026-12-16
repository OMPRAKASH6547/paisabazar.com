import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireSession } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { siteConfig } from "@/config/site";
import { writeAudit } from "@/lib/services/audit";
import { notify } from "@/lib/services/notifications";
import { Provider } from "@/models/Provider";
import { Subscription } from "@/models/Subscription";
import { getSystemSettings } from "@/models/SystemSettings";
import { z } from "zod";

const schema = z.object({
  action: z.enum(["start_simulated", "cancel"]),
});

export async function GET() {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  await dbConnect();
  const provider = await Provider.findOne({ user: session.user.id });
  if (!provider) return jsonSuccess({ subscription: null });
  const subscription = await Subscription.findOne({ provider: provider._id }).sort({ createdAt: -1 });
  const settings = await getSystemSettings();
  return jsonSuccess({
    subscription,
    pricing: {
      individual: settings.individualPlanPriceInr,
      business: settings.businessPlanPriceInr,
    },
    paymentGatewayConfigured: Boolean(process.env.PAYMENT_GATEWAY_KEY),
  });
}

export async function POST(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Invalid subscription action");

  await dbConnect();
  const provider = await Provider.findOne({ user: session.user.id });
  if (!provider) return jsonError("Become a provider first.");
  if (!["approved", "active"].includes(provider.status) && parsed.data.action === "start_simulated") {
    return jsonError("Subscription is available after provider approval.");
  }

  if (parsed.data.action === "cancel") {
    await Subscription.updateMany({ provider: provider._id, status: "active" }, { status: "cancelled" });
    return jsonSuccess({ cancelled: true });
  }

  if (process.env.PAYMENT_GATEWAY_KEY) {
    return jsonSuccess({
      checkout: "pending",
      message: "Payment gateway key detected. Wire the licensed checkout here before collecting fees.",
    });
  }

  const settings = await getSystemSettings();
  const amount =
    provider.type === "business"
      ? settings.businessPlanPriceInr
      : settings.individualPlanPriceInr;
  const start = new Date();
  const end = new Date();
  end.setMonth(end.getMonth() + 1);

  const subscription = await Subscription.create({
    provider: provider._id,
    user: session.user.id,
    plan: provider.type,
    amountInr: amount,
    status: "active",
    startDate: start,
    endDate: end,
    paymentGateway: "simulated_dev",
    gatewayNote:
      "Simulated local activation. Live billing stays disabled until a compliant Indian payment gateway is configured.",
  });
  provider.subscription = subscription._id;
  if (provider.status === "approved") provider.status = "active";
  await provider.save();
  await notify({
    userId: session.user.id,
    title: "Subscription activated (simulated)",
    body: `Your ${provider.type} plan is active until ${end.toDateString()}. This is not a real payment.`,
    type: "subscription",
    link: "/provider",
  });
  await writeAudit({
    actor: session.user.id,
    action: "subscription.simulated_activate",
    entityType: "Subscription",
    entityId: String(subscription._id),
    metadata: { amount, plan: provider.type },
  });

  return jsonSuccess({ subscription, notice: siteConfig.legal.notAWallet });
}
