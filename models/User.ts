import { roles, type Role } from "@/config/site";
import { addressSchema, geoPointSchema } from "@/models/shared";
import mongoose, { type InferSchemaType, type Model, Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, trim: true, index: true, sparse: true },
    passwordHash: { type: String, required: true, select: false },
    image: { type: String },
    role: {
      type: String,
      enum: roles,
      default: "customer" satisfies Role,
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
      index: true,
    },
    emailVerified: { type: Date },
    phoneVerified: { type: Date },
    address: addressSchema,
    lastKnownLocation: geoPointSchema,
    savedProviders: [{ type: Schema.Types.ObjectId, ref: "Provider" }],
    searchHistory: [
      {
        amount: Number,
        serviceType: String,
        radiusKm: Number,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    consents: {
      terms: { type: Boolean, default: false },
      privacy: { type: Boolean, default: false },
      location: { type: Boolean, default: false },
      acceptedAt: Date,
    },
    provider: { type: Schema.Types.ObjectId, ref: "Provider" },
    business: { type: Schema.Types.ObjectId, ref: "Business" },
    staffProfile: { type: Schema.Types.ObjectId, ref: "Staff" },
  },
  { timestamps: true },
);

userSchema.index({ createdAt: -1 });

export type UserDocument = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const User: Model<UserDocument> =
  mongoose.models.User ?? mongoose.model<UserDocument>("User", userSchema);
