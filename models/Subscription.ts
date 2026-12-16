import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const subscriptionSchema = new Schema(
  {
    provider: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
      index: true,
    },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    plan: { type: String, enum: ["individual", "business"], required: true },
    amountInr: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["pending", "active", "expired", "cancelled"],
      default: "pending",
      index: true,
    },
    startDate: { type: Date },
    endDate: { type: Date },
    reminderSentAt: { type: Date },
    paymentGateway: {
      type: String,
      default: "not_configured",
    },
    gatewayNote: {
      type: String,
      default:
        "Live payment processing is disabled until a compliant payment gateway is configured. Admin or simulated activation only.",
    },
  },
  { timestamps: true },
);

subscriptionSchema.index({ status: 1, endDate: 1 });

export type SubscriptionDocument = InferSchemaType<typeof subscriptionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Subscription: Model<SubscriptionDocument> =
  mongoose.models.Subscription ??
  mongoose.model<SubscriptionDocument>("Subscription", subscriptionSchema);
