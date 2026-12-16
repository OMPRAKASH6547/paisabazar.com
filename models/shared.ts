import { Schema } from "mongoose";

export const addressSchema = new Schema(
  {
    full: { type: String, trim: true },
    line1: { type: String, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    country: { type: String, trim: true, default: "India" },
  },
  { _id: false },
);

export const geoPointSchema = new Schema(
  {
    type: { type: String, enum: ["Point"], required: true, default: "Point" },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (value: number[]) =>
          Array.isArray(value) &&
          value.length === 2 &&
          value[0] >= -180 &&
          value[0] <= 180 &&
          value[1] >= -90 &&
          value[1] <= 90,
        message: "Coordinates must be [longitude, latitude]",
      },
    },
  },
  { _id: false },
);

export const operatingHourSchema = new Schema(
  {
    day: { type: Number, min: 0, max: 6, required: true },
    open: { type: String, default: "09:00" },
    close: { type: String, default: "21:00" },
    closed: { type: Boolean, default: false },
  },
  { _id: false },
);

export const defaultOperatingHours = Array.from({ length: 7 }, (_, day) => ({
  day,
  open: "09:00",
  close: "21:00",
  closed: day === 0,
}));
