import { geoPointSchema } from "@/models/shared";
import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const availabilitySnapshot = {
  cashAvailable: Boolean,
  digitalAvailable: Boolean,
  minAmount: Number,
  maxAmount: Number,
  availabilityStatus: String,
};

const availabilityLogSchema = new Schema(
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
    previous: availabilitySnapshot,
    next: availabilitySnapshot,
    gps: geoPointSchema,
    distanceMeters: { type: Number },
    verificationResult: { type: String },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
);

availabilityLogSchema.index({ branch: 1, createdAt: -1 });

export type AvailabilityLogDocument = InferSchemaType<
  typeof availabilityLogSchema
> & { _id: mongoose.Types.ObjectId };

export const AvailabilityLog: Model<AvailabilityLogDocument> =
  mongoose.models.AvailabilityLog ??
  mongoose.model<AvailabilityLogDocument>("AvailabilityLog", availabilityLogSchema);
