import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const complaintSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    againstUser: { type: Schema.Types.ObjectId, ref: "User" },
    provider: { type: Schema.Types.ObjectId, ref: "Provider" },
    booking: { type: Schema.Types.ObjectId, ref: "Booking" },
    subject: { type: String, required: true, maxlength: 160 },
    description: { type: String, required: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ["open", "in_review", "resolved", "rejected"],
      default: "open",
      index: true,
    },
    adminNote: { type: String },
    resolvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
);

export type ComplaintDocument = InferSchemaType<typeof complaintSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Complaint: Model<ComplaintDocument> =
  mongoose.models.Complaint ??
  mongoose.model<ComplaintDocument>("Complaint", complaintSchema);
