import { z } from "zod"

const currentYear = new Date().getFullYear()

/** Optional amount in major units (e.g. 350.5), at most two decimals. */
const costField = z
  .number()
  .min(0, "Amount cannot be negative")
  .max(10_000_000, "Amount is too large")
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, "Use at most 2 decimals")
  .optional()

export const serviceRecordSchema = z.object({
  make: z.string().trim().min(1, "Make is required").max(60),
  model: z.string().trim().min(1, "Model is required").max(60),
  year: z
    .number({ error: "Year is required" })
    .int("Year must be a whole number")
    .min(1900, "Year must be 1900 or later")
    .max(currentYear + 1, `Year cannot be later than ${currentYear + 1}`),
  licensePlate: z.string().trim().min(1, "License plate is required").max(20),
  clientName: z.string().trim().min(1, "Client name is required").max(120),
  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(2000, "Description is too long"),
  serviceDate: z.date({ error: "Service date is required" }),
  mileage: z
    .number()
    .int("Mileage must be a whole number")
    .min(0, "Mileage cannot be negative")
    .max(2_000_000, "Mileage is too large")
    .optional(),
  laborCost: costField,
  partsCost: costField,
})

export type ServiceRecordInput = z.infer<typeof serviceRecordSchema>
