import { jsonError, jsonSuccess } from "@/lib/api/http";
import { requireSession } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { notify } from "@/lib/services/notifications";
import { writeAudit } from "@/lib/services/audit";
import { bookingStatusSchema } from "@/lib/validations/booking";
import { Booking } from "@/models/Booking";

const providerStatuses = ["accepted", "confirmed", "in_progress", "cancelled", "disputed"];
const customerStatuses = ["cancelled", "disputed", "completed"];

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  const { id } = await context.params;
  await dbConnect();
  const booking = await Booking.findById(id).populate("provider").populate("branch").populate("customer");
  if (!booking) return jsonError("Booking not found", 404);
  return jsonSuccess({ booking });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  const { id } = await context.params;
  const parsed = bookingStatusSchema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Invalid status update");

  await dbConnect();
  const booking = await Booking.findById(id);
  if (!booking) return jsonError("Booking not found", 404);

  const isCustomer = String(booking.customer) === session.user.id;
  const isProvider = session.user.providerId && String(booking.provider) === session.user.providerId;
  const isAdmin = session.user.role === "super_admin";

  if (!isCustomer && !isProvider && !isAdmin) return jsonError("Not allowed", 403);

  if (parsed.data.status === "completed") {
    if (isCustomer) booking.customerCompletedAt = new Date();
    if (isProvider || isAdmin) booking.providerCompletedAt = new Date();
    if (booking.customerCompletedAt && booking.providerCompletedAt) {
      booking.status = "completed";
    }
  } else {
    if (isCustomer && !customerStatuses.includes(parsed.data.status) && !isAdmin) {
      return jsonError("Customers cannot move the booking to this status.");
    }
    if (isProvider && !providerStatuses.includes(parsed.data.status) && !isAdmin) {
      return jsonError("Providers cannot move the booking to this status.");
    }
    booking.status = parsed.data.status;
    if (parsed.data.status === "cancelled") {
      booking.cancelledBy = session.user.id as never;
      booking.cancelReason = parsed.data.note;
    }
  }

  booking.timeline.push({
    status: booking.status,
    actor: session.user.id as never,
    note: parsed.data.note,
    at: new Date(),
  });
  await booking.save();

  await writeAudit({
    actor: session.user.id,
    action: "booking.status",
    entityType: "Booking",
    entityId: String(booking._id),
    metadata: { status: booking.status },
  });

  const { Provider } = await import("@/models/Provider");
  const providerDoc = await Provider.findById(booking.provider);
  const notifyUserId = isCustomer ? String(providerDoc?.user ?? "") : String(booking.customer);
  if (notifyUserId) {
    await notify({
      userId: notifyUserId,
      title: "Booking updated",
      body: `Booking is now ${booking.status.replaceAll("_", " ")}. Status changes do not mean a payment moved through MyPaisa.`,
      type: "booking",
      link: `/customer/bookings/${booking._id}`,
    });
  }

  return jsonSuccess({
    booking,
    notice:
      "Both parties must confirm completion. A status update is not proof that cash or a digital payment occurred.",
  });
}
