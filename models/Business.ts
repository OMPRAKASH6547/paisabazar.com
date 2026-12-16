import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const businessSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    provider: { type: Schema.Types.ObjectId, ref: "Provider", index: true },
    name: { type: String, required: true, trim: true },
    gstin: { type: String, trim: true, uppercase: true },
    registrationNumber: { type: String, trim: true },
    documents: [
      {
        label: String,
        url: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    status: {
      type: String,
      enum: ["draft", "pending", "active", "suspended"],
      default: "draft",
      index: true,
    },
  },
  { timestamps: true },
);

export type BusinessDocument = InferSchemaType<typeof businessSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Business: Model<BusinessDocument> =
  mongoose.models.Business ??
  mongoose.model<BusinessDocument>("Business", businessSchema);
