import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const providerVerificationSchema = new Schema(
  {
    provider: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
      unique: true,
      index: true,
    },
    panLast4: { type: String },
    panHash: { type: String },
    panStatus: {
      type: String,
      enum: ["not_started", "simulated", "pending", "verified", "failed"],
      default: "not_started",
    },
    identityStatus: {
      type: String,
      enum: ["not_started", "simulated", "pending", "verified", "failed"],
      default: "not_started",
    },
    addressStatus: {
      type: String,
      enum: ["not_started", "simulated", "pending", "verified", "failed"],
      default: "not_started",
    },
    businessDocuments: [
      {
        label: String,
        url: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    consentGiven: { type: Boolean, default: false },
    consentAt: { type: Date },
    notes: { type: String },
    simulated: { type: Boolean, default: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
);

export type ProviderVerificationDocument = InferSchemaType<
  typeof providerVerificationSchema
> & { _id: mongoose.Types.ObjectId };

export const ProviderVerification: Model<ProviderVerificationDocument> =
  mongoose.models.ProviderVerification ??
  mongoose.model<ProviderVerificationDocument>(
    "ProviderVerification",
    providerVerificationSchema,
  );
