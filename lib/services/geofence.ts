import { siteConfig } from "@/config/site";
import { haversineDistanceMeters } from "@/lib/geospatial";
import { dbConnect } from "@/lib/db/connect";
import { Branch } from "@/models/Branch";
import { LocationVerificationLog } from "@/models/LocationVerificationLog";
import { getSystemSettings } from "@/models/SystemSettings";
import type { LocationFix } from "@/types";

export async function verifyBranchPresence(input: {
  userId: string;
  branchId: string;
  location: LocationFix;
  ip?: string;
  userAgent?: string;
}) {
  await dbConnect();
  const settings = await getSystemSettings();
  const branch = await Branch.findById(input.branchId);
  if (!branch?.location?.coordinates) {
    throw new Error("Branch location is not registered.");
  }

  const [branchLng, branchLat] = branch.location.coordinates;
  const capturedAt = input.location.capturedAt
    ? new Date(input.location.capturedAt)
    : new Date();
  const ageMs = Date.now() - capturedAt.getTime();

  let result: "allowed" | "denied_distance" | "denied_accuracy" | "denied_stale" =
    "allowed";

  if (Number.isNaN(capturedAt.getTime()) || ageMs > siteConfig.locationFixMaxAgeMs) {
    result = "denied_stale";
  } else if (
    input.location.accuracy &&
    input.location.accuracy > settings.gpsMinAccuracyMeters
  ) {
    result = "denied_accuracy";
  }

  const distanceMeters = haversineDistanceMeters(
    input.location.latitude,
    input.location.longitude,
    branchLat,
    branchLng,
  );

  if (result === "allowed" && distanceMeters > settings.geofenceRadiusMeters) {
    result = "denied_distance";
  }

  const log = await LocationVerificationLog.create({
    user: input.userId,
    branch: branch._id,
    requestedLocation: {
      type: "Point",
      coordinates: [input.location.longitude, input.location.latitude],
    },
    branchLocation: branch.location,
    distanceMeters,
    accuracyMeters: input.location.accuracy,
    geofenceRadiusMeters: settings.geofenceRadiusMeters,
    withinGeofence: result === "allowed",
    result,
    capturedAt,
    ip: input.ip,
    userAgent: input.userAgent,
  });

  return {
    allowed: result === "allowed",
    result,
    distanceMeters,
    geofenceRadiusMeters: settings.geofenceRadiusMeters,
    accuracyMeters: input.location.accuracy,
    logId: String(log._id),
    message:
      result === "allowed"
        ? "Location verified within the branch geofence."
        : result === "denied_distance"
          ? "You are currently outside this branch location. Please visit the branch to update availability."
          : result === "denied_accuracy"
            ? "GPS accuracy is insufficient. Move outdoors or retry."
            : "Location timestamp is stale. Capture a fresh GPS reading.",
  };
}
