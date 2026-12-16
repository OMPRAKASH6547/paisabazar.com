import { siteConfig } from "@/config/site";
import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const systemSettingsSchema = new Schema(
  {
    key: { type: String, unique: true, default: "global" },
    geofenceRadiusMeters: {
      type: Number,
      default: siteConfig.defaultGeofenceRadiusMeters,
      min: 25,
      max: 2000,
    },
    gpsMinAccuracyMeters: {
      type: Number,
      default: siteConfig.gpsMinAccuracyMeters,
    },
    individualPlanPriceInr: {
      type: Number,
      default: siteConfig.subscriptions.individual.priceInr,
    },
    businessPlanPriceInr: {
      type: Number,
      default: siteConfig.subscriptions.business.priceInr,
    },
    searchDefaultRadiusKm: {
      type: Number,
      default: siteConfig.search.defaultRadiusKm,
    },
  },
  { timestamps: true },
);

export type SystemSettingsDocument = InferSchemaType<
  typeof systemSettingsSchema
> & { _id: mongoose.Types.ObjectId };

export const SystemSettings: Model<SystemSettingsDocument> =
  mongoose.models.SystemSettings ??
  mongoose.model<SystemSettingsDocument>("SystemSettings", systemSettingsSchema);

export async function getSystemSettings() {
  const existing = await SystemSettings.findOne({ key: "global" });
  if (existing) return existing;
  return SystemSettings.create({ key: "global" });
}
