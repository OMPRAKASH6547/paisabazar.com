import { jsonError, jsonSuccess, getClientMeta } from "@/lib/api/http";
import { requireSession } from "@/lib/auth/session";
import { dbConnect } from "@/lib/db/connect";
import { toGeoJson } from "@/lib/geospatial";
import { writeAudit } from "@/lib/services/audit";
import { notify } from "@/lib/services/notifications";
import { verifyIdentityDocument, verifyPan } from "@/lib/services/verification";
import { onboardingSchema } from "@/lib/validations/provider";
import { Branch } from "@/models/Branch";
import { Business } from "@/models/Business";
import { Provider } from "@/models/Provider";
import { ProviderVerification } from "@/models/ProviderVerification";
import { User } from "@/models/User";

export async function GET() {
  const { session, error } = await requireSession();
  if (error || !session) return error;
  await dbConnect();
  const provider = await Provider.findOne({ user: session.user.id })
    .populate("business")
    .populate("primaryBranch")
    .populate("subscription");
  const verification = provider
    ? await ProviderVerification.findOne({ provider: provider._id })
    : null;
  return jsonSuccess({ provider, verification });
}

export async function POST(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session) return error;

  const parsed = onboardingSchema.safeParse(await request.json());
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path.join(".");
    return jsonError(
      issue ? `${field ? `${field}: ` : ""}${issue.message}` : "Invalid onboarding data",
    );
  }
  const data = parsed.data;
  if (data.maxAmount < data.minAmount) return jsonError("Maximum amount must be greater than minimum.");
  if (!data.identityConsent) return jsonError("Verification consent is required.");

  await dbConnect();
  const user = await User.findById(session.user.id);
  if (!user) return jsonError("User not found", 404);

  let provider = await Provider.findOne({ user: user._id });
  const residentialLocation = toGeoJson(data.location.longitude, data.location.latitude);

  if (!provider) {
    provider = await Provider.create({
      user: user._id,
      type: data.type,
      status: "draft",
      displayName: data.fullName,
      photoUrl: data.photoUrl,
      residentialAddress: data.address,
      residentialLocation,
      services: {
        cash: data.cash,
        digital: data.digital,
        pickup: data.pickup,
        delivery: data.delivery,
        minAmount: data.minAmount,
        maxAmount: data.maxAmount,
      },
    });
  } else {
    provider.type = data.type;
    provider.displayName = data.fullName;
    provider.photoUrl = data.photoUrl;
    provider.residentialAddress = data.address;
    provider.residentialLocation = residentialLocation;
    provider.set("services.cash", data.cash);
    provider.set("services.digital", data.digital);
    provider.set("services.pickup", data.pickup);
    provider.set("services.delivery", data.delivery);
    provider.set("services.minAmount", data.minAmount);
    provider.set("services.maxAmount", data.maxAmount);
  }

  if (data.type === "business") {
    const business =
      (await Business.findOne({ owner: user._id })) ??
      (await Business.create({
        owner: user._id,
        provider: provider._id,
        name: data.businessName || data.fullName,
        gstin: data.gstin,
        status: "pending",
      }));
    business.name = data.businessName || business.name;
    business.gstin = data.gstin;
    business.provider = provider._id;
    await business.save();
    provider.business = business._id;
  }

  if (data.type === "individual") {
    const branch =
      (await Branch.findOne({ provider: provider._id, kind: "individual" })) ??
      (await Branch.create({
        provider: provider._id,
        kind: "individual",
        name: `${data.fullName} — service point`,
        address: data.address,
        location: residentialLocation,
        cashAvailable: data.cash,
        digitalAvailable: data.digital,
        minAmount: data.minAmount,
        maxAmount: data.maxAmount,
        pickup: data.pickup,
        delivery: data.delivery,
        status: "pending",
        availabilityStatus: "unavailable",
      }));
    branch.address = data.address;
    branch.location = residentialLocation;
    await branch.save();
    provider.primaryBranch = branch._id;
  }

  let panResult = null;
  if (data.pan) panResult = await verifyPan(data.pan);
  const identity = await verifyIdentityDocument();

  const verification =
    (await ProviderVerification.findOne({ provider: provider._id })) ??
    (await ProviderVerification.create({ provider: provider._id }));

  verification.consentGiven = true;
  verification.consentAt = new Date();
  verification.simulated = !process.env.PAN_VERIFICATION_API_KEY;
  if (panResult) {
    verification.panHash = panResult.panHash;
    verification.panLast4 = panResult.panLast4;
    verification.panStatus = panResult.mode === "simulated" ? "simulated" : panResult.status;
  }
  verification.identityStatus = identity.mode === "simulated" ? "simulated" : identity.status;
  verification.addressStatus = "pending";
  await verification.save();

  provider.status = "submitted";
  provider.submittedAt = new Date();
  if (panResult?.status === "verified" || panResult?.mode === "simulated") {
    provider.status = "under_review";
  }
  await provider.save();

  user.provider = provider._id;
  if (provider.business) user.business = provider.business;
  await user.save();

  const meta = getClientMeta(request);
  await writeAudit({
    actor: String(user._id),
    action: "provider.onboarding.submit",
    entityType: "Provider",
    entityId: String(provider._id),
    metadata: { type: data.type, simulatedVerification: verification.simulated },
    ...meta,
  });
  await notify({
    userId: String(user._id),
    title: "Application submitted",
    body: "Your provider application is under review. Identity checks are separate from service authorization.",
    type: "provider",
    link: "/provider/onboarding",
  });

  return jsonSuccess({
    providerId: String(provider._id),
    status: provider.status,
    verification: {
      pan: verification.panStatus,
      identity: verification.identityStatus,
      simulated: verification.simulated,
    },
  });
}
