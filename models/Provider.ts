import { providerStatuses } from "@/config/site";
import {
  addressSchema,
  defaultOperatingHours,
  geoPointSchema,
  operatingHourSchema,
} from "@/models/shared";
import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const providerSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    type: { type: String, enum: ["individual", "business"], required: true },
    status: {
      type: String,
      enum: providerStatuses,
      default: "draft",
      index: true,
    },
    displayName: { type: String, trim: true, required: true },
    photoUrl: { type: String },
    residentialAddress: addressSchema,
    residentialLocation: geoPointSchema,
    services: {
      cash: { type: Boolean, default: true },
      digital: { type: Boolean, default: true },
      pickup: { type: Boolean, default: true },
      delivery: { type: Boolean, default: false },
      minAmount: { type: Number, default: 500, min: 0 },
      maxAmount: { type: Number, default: 20000, min: 0 },
      operatingHours: { type: [operatingHourSchema], default: defaultOperatingHours },
    },
    business: { type: Schema.Types.ObjectId, ref: "Business" },
    primaryBranch: { type: Schema.Types.ObjectId, ref: "Branch" },
    subscription: { type: Schema.Types.ObjectId, ref: "Subscription" },
    ratingAverage: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    rejectionReason: { type: String },
    submittedAt: { type: Date },
    approvedAt: { type: Date },
    authorizedAt: { type: Date },
    identityVerifiedAt: { type: Date },
  },
  { timestamps: true },
);

providerSchema.index({ status: 1, type: 1 });
providerSchema.index({ displayName: "text" });

export type ProviderDocument = InferSchemaType<typeof providerSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Provider: Model<ProviderDocument> =
  mongoose.models.Provider ??
  mongoose.model<ProviderDocument>("Provider", providerSchema);
