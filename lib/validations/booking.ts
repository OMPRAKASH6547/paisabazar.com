import { z } from "zod";

export const searchSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  radiusKm: z.number().min(1).max(25).default(5),
  amount: z.number().min(0).optional(),
  serviceType: z.enum(["cash", "online", "both"]).default("both"),
  fulfillment: z.enum(["pickup", "delivery", "any"]).default("any"),
  providerKind: z.enum(["individual", "business", "any"]).default("any"),
});

export const bookingCreateSchema = z.object({
  branchId: z.string().min(8),
  amount: z.number().min(1),
  serviceType: z.enum(["cash", "online"]),
  fulfillment: z.enum(["pickup", "delivery"]),
  note: z.string().max(500).optional(),
});

export const bookingStatusSchema = z.object({
  status: z.enum([
    "accepted",
    "confirmed",
    "in_progress",
    "completed",
    "cancelled",
    "disputed",
  ]),
  note: z.string().max(500).optional(),
});
