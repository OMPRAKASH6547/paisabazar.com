import { bookingStatuses } from "@/config/site";
import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const bookingSchema = new Schema(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    provider: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
      index: true,
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },
    amount: { type: Number, required: true, min: 1 },
    serviceType: {
      type: String,
      enum: ["cash", "online", "both"],
      required: true,
    },
    fulfillment: {
      type: String,
      enum: ["pickup", "delivery"],
      required: true,
    },
    charges: {
      convenienceFee: { type: Number, default: 0 },
      deliveryFee: { type: Number, default: 0 },
      totalPayableAtCounter: { type: Number, default: 0 },
      note: { type: String },
    },
    status: {
      type: String,
      enum: bookingStatuses,
      default: "requested",
      index: true,
    },
    customerNote: { type: String, maxlength: 500 },
    providerNote: { type: String, maxlength: 500 },
    customerCompletedAt: { type: Date },
    providerCompletedAt: { type: Date },
    cancelledBy: { type: Schema.Types.ObjectId, ref: "User" },
    cancelReason: { type: String },
    timeline: [
      {
        status: String,
        actor: { type: Schema.Types.ObjectId, ref: "User" },
        note: String,
        at: { type: Date, default: Date.now },
      },
    ],
    fundsDisclaimerAcknowledged: { type: Boolean, default: true },
  },
  { timestamps: true },
);

bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ customer: 1, createdAt: -1 });
bookingSchema.index({ provider: 1, status: 1, createdAt: -1 });

export type BookingDocument = InferSchemaType<typeof bookingSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Booking: Model<BookingDocument> =
  mongoose.models.Booking ??
  mongoose.model<BookingDocument>("Booking", bookingSchema);
