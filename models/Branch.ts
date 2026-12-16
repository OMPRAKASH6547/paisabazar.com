import {
  addressSchema,
  defaultOperatingHours,
  geoPointSchema,
  operatingHourSchema,
} from "@/models/shared";
import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const branchSchema = new Schema(
  {
    provider: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
      index: true,
    },
    business: { type: Schema.Types.ObjectId, ref: "Business", index: true },
    kind: { type: String, enum: ["individual", "business"], required: true },
    name: { type: String, required: true, trim: true },
    address: { type: addressSchema, required: true },
    location: { type: geoPointSchema, required: true },
    cashAvailable: { type: Boolean, default: true },
    digitalAvailable: { type: Boolean, default: true },
    minAmount: { type: Number, default: 500 },
    maxAmount: { type: Number, default: 20000 },
    pickup: { type: Boolean, default: true },
    delivery: { type: Boolean, default: false },
    availabilityStatus: {
      type: String,
      enum: ["available", "unavailable"],
      default: "unavailable",
      index: true,
    },
    operatingHours: { type: [operatingHourSchema], default: defaultOperatingHours },
    status: {
      type: String,
      enum: ["draft", "pending", "active", "suspended", "relocation_pending"],
      default: "pending",
      index: true,
    },
    manager: { type: Schema.Types.ObjectId, ref: "User" },
    lastAvailabilityAt: { type: Date },
    lastVerifiedAt: { type: Date },
    pendingLocation: geoPointSchema,
    pendingAddress: addressSchema,
    locationChangeReason: { type: String },
  },
  { timestamps: true },
);

branchSchema.index({ location: "2dsphere" });
branchSchema.index({
  status: 1,
  availabilityStatus: 1,
  cashAvailable: 1,
  digitalAvailable: 1,
});

export type BranchDocument = InferSchemaType<typeof branchSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Branch: Model<BranchDocument> =
  mongoose.models.Branch ?? mongoose.model<BranchDocument>("Branch", branchSchema);
