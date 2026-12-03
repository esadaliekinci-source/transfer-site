import { z } from "zod";

export const quoteRequestSchema = z.object({
  destinationId: z.string().min(1).max(100),
  direction: z.enum(["from_airport", "to_airport"]),
  passengers: z.number().int().min(1).max(100),
});

export const bookingSchema = z.object({
  quoteToken: z.string().min(20),
  vehicleId: z.string().min(1).max(100),
  customerName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^\+?[0-9\s().-]{10,20}$/),
  email: z.string().trim().email().max(120),
  pickupAddress: z.string().trim().min(3).max(300),
  dropoffAddress: z.string().trim().min(3).max(300),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  passengerCount: z.number().int().min(1).max(100),
  luggageCount: z.number().int().min(0).max(100),
  flightNumber: z
    .string()
    .trim()
    .max(12)
    .regex(/^[A-Za-z0-9 -]*$/)
    .optional()
    .default(""),
  note: z.string().trim().max(500).optional().default(""),
  locale: z.enum(["tr", "en", "de", "ru"]).optional().default("tr"),
  /** Honeypot: real users never fill this in. */
  website: z.string().max(0).optional(),
});

export const vehicleSchema = z.object({
  name: z.string().trim().min(2).max(60),
  capacity: z.number().int().min(1).max(60),
  luggageCapacity: z.number().int().min(0).max(100),
  image: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((v) => v.startsWith("/") || v.startsWith("https://"), "image must be /path or https:// URL"),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(1000),
});

/** price per vehicle id; null (or a missing key) removes the price. */
export const destinationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  active: z.boolean(),
  sortOrder: z.number().int().min(0).max(10_000),
  prices: z.record(z.string().min(1).max(100), z.number().int().min(1).max(10_000_000).nullable()),
});

export const statusSchema = z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]);

export const loginSchema = z.object({
  email: z.string().trim().min(3).max(200),
  password: z.string().min(1).max(200),
});
