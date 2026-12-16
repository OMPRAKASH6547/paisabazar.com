import { z } from "zod";

export const addressSchema = z.object({
  full: z.string().min(3).max(300),
  line1: z.string().max(160).optional(),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  postalCode: z.string().min(4).max(12),
  country: z.string().default("India"),
});

export const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().min(0).max(5000).optional(),
  capturedAt: z.string().datetime().optional(),
});

const onboardingAddressSchema = addressSchema.extend({
  full: z.string().max(300),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
  postalCode: z.string().max(12).optional(),
});

export const onboardingSchema = z.object({
  fullName: z.string().min(2).max(120),
  mobile: z.string().min(10).max(15),
  email: z.string().email(),
  photoUrl: z.string().url().optional(),
  type: z.enum(["individual", "business"]),
  address: onboardingAddressSchema,
  location: locationSchema,
  pan: z.string().max(10).optional(),
  identityConsent: z.boolean(),
  cash: z.boolean(),
  digital: z.boolean(),
  pickup: z.boolean(),
  delivery: z.boolean(),
  minAmount: z.number().min(0),
  maxAmount: z.number().min(0),
  businessName: z.string().trim().min(2).max(160).optional().or(z.literal("")),
  gstin: z.string().max(15).optional(),
});

export const availabilitySchema = z.object({
  cashAvailable: z.boolean(),
  digitalAvailable: z.boolean(),
  minAmount: z.number().min(0),
  maxAmount: z.number().min(0),
  availabilityStatus: z.enum(["available", "unavailable"]),
  location: locationSchema,
});

export const branchSchema = z.object({
  name: z.string().min(2).max(120),
  address: addressSchema,
  location: locationSchema,
  cashAvailable: z.boolean().default(true),
  digitalAvailable: z.boolean().default(true),
  minAmount: z.number().min(0).default(500),
  maxAmount: z.number().min(0).default(20000),
  pickup: z.boolean().default(true),
  delivery: z.boolean().default(false),
});
