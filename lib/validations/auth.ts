import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(10).max(15).optional(),
  password: z.string().min(8).max(72),
  terms: z.literal(true),
  privacy: z.literal(true),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const profileSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(10).max(15).optional(),
});
