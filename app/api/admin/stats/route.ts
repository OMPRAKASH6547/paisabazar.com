import { jsonSuccess } from "@/lib/api/http";
import { requireRole } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { Booking } from "@/models/Booking";
import { Complaint } from "@/models/Complaint";
import { Provider } from "@/models/Provider";
import { Subscription } from "@/models/Subscription";
import { User } from "@/models/User";

export async function GET() {
  const { error } = await requireRole(["super_admin"]);
  if (error) return error;
  await dbConnect();

  const [
    totalUsers,
    totalProviders,
    pendingApplications,
    activeProviders,
    suspendedProviders,
    totalBookings,
    disputes,
    activeSubscriptions,
  ] = await Promise.all([
    User.countDocuments(),
    Provider.countDocuments(),
    Provider.countDocuments({ status: { $in: ["submitted", "under_review", "authorization_pending"] } }),
    Provider.countDocuments({ status: "active" }),
    Provider.countDocuments({ status: "suspended" }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: "disputed" }),
    Subscription.countDocuments({ status: "active", endDate: { $gt: new Date() } }),
  ]);

  const openComplaints = await Complaint.countDocuments({ status: { $in: ["open", "in_review"] } });

  return jsonSuccess({
    totalUsers,
    totalProviders,
    pendingApplications,
    activeProviders,
    suspendedProviders,
    totalBookings,
    disputes,
    activeSubscriptions,
    openComplaints,
  });
}
