import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const staffSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    business: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    provider: { type: Schema.Types.ObjectId, ref: "Provider", index: true },
    branches: [{ type: Schema.Types.ObjectId, ref: "Branch" }],
    role: { type: String, enum: ["manager", "staff"], default: "staff" },
    status: {
      type: String,
      enum: ["invited", "active", "suspended"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true },
);

staffSchema.index({ business: 1, status: 1 });

export type StaffDocument = InferSchemaType<typeof staffSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Staff: Model<StaffDocument> =
  mongoose.models.Staff ?? mongoose.model<StaffDocument>("Staff", staffSchema);
