import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireSession } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { notify } from "@/lib/services/notifications";
import { writeAudit } from "@/lib/services/audit";
import { bookingCreateSchema } from "@/lib/validations/booking";
import { Booking } from "@/models/Booking";
import { Branch } from "@/models/Branch";
import { Provider } from "@/models/Provider";
import { siteConfig } from "@/config/site";

export async function GET(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  await dbConnect();
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") ?? "customer";

  const filter =
    scope === "provider" && session.user.providerId
      ? { provider: session.user.providerId }
      : { customer: session.user.id };

  const bookings = await Booking.find(filter)
    .populate("provider")
    .populate("branch")
    .populate("customer")
    .sort({ createdAt: -1 })
    .limit(100);
  return jsonSuccess({ bookings });
}

export async function POST(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session) return error;

  const parsed = bookingCreateSchema.safeParse(await request.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid booking");

  await dbConnect();
  const branch = await Branch.findById(parsed.data.branchId);
  if (!branch || branch.status !== "active" || branch.availabilityStatus !== "available") {
    return jsonError("This provider is not currently available.");
  }
  if (parsed.data.amount < branch.minAmount || parsed.data.amount > branch.maxAmount) {
    return jsonError("Requested amount is outside this provider's range.");
  }
  if (parsed.data.serviceType === "cash" && !branch.cashAvailable) {
    return jsonError("Cash availability is not listed for this location.");
  }
  if (parsed.data.serviceType === "online" && !branch.digitalAvailable) {
    return jsonError("Digital availability is not listed for this location.");
  }
  if (parsed.data.fulfillment === "delivery" && !branch.delivery) {
    return jsonError("Delivery is not offered at this location.");
  }

  const provider = await Provider.findById(branch.provider);
  if (!provider || provider.status !== "active") return jsonError("Provider is not active.");

  const deliveryFee = parsed.data.fulfillment === "delivery" ? 49 : 0;
  const booking = await Booking.create({
    customer: session.user.id,
    provider: provider._id,
    branch: branch._id,
    amount: parsed.data.amount,
    serviceType: parsed.data.serviceType,
    fulfillment: parsed.data.fulfillment,
    customerNote: parsed.data.note,
    charges: {
      convenienceFee: 0,
      deliveryFee,
      totalPayableAtCounter: parsed.data.amount + deliveryFee,
      note: siteConfig.legal.notAWallet,
    },
    status: "requested",
    timeline: [{ status: "requested", actor: session.user.id, note: "Booking requested" }],
  });

  await notify({
    userId: String(provider.user),
    title: "New booking request",
    body: `A customer requested ₹${parsed.data.amount} (${parsed.data.serviceType}).`,
    type: "booking",
    link: "/provider/bookings",
  });
  await writeAudit({
    actor: session.user.id,
    action: "booking.create",
    entityType: "Booking",
    entityId: String(booking._id),
  });

  return jsonSuccess({ booking }, 201);
}
