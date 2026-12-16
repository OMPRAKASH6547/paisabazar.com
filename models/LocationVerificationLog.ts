import { geoPointSchema } from "@/models/shared";
import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const locationVerificationLogSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },
    requestedLocation: { type: geoPointSchema, required: true },
    branchLocation: { type: geoPointSchema, required: true },
    distanceMeters: { type: Number, required: true },
    accuracyMeters: { type: Number },
    geofenceRadiusMeters: { type: Number, required: true },
    withinGeofence: { type: Boolean, required: true },
    result: {
      type: String,
      enum: ["allowed", "denied_distance", "denied_accuracy", "denied_stale"],
      required: true,
    },
    capturedAt: { type: Date, required: true },
    ip: { type: String },
    userAgent: { type: String },
    note: { type: String },
  },
  { timestamps: true },
);

locationVerificationLogSchema.index({ branch: 1, createdAt: -1 });
locationVerificationLogSchema.index({ user: 1, createdAt: -1 });

export type LocationVerificationLogDocument = InferSchemaType<
  typeof locationVerificationLogSchema
> & { _id: mongoose.Types.ObjectId };

export const LocationVerificationLog: Model<LocationVerificationLogDocument> =
  mongoose.models.LocationVerificationLog ??
  mongoose.model<LocationVerificationLogDocument>(
    "LocationVerificationLog",
    locationVerificationLogSchema,
  );
