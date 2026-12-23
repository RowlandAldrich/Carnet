import { z } from "zod"

import { CAR_DOCUMENT_TYPES } from "@/lib/utils/car-documents"

export const carDocumentTypeSchema = z.enum(CAR_DOCUMENT_TYPES)

export const carDocumentSchema = z.object({
  // Kept as text (yyyy-MM-dd) so no time zone can move it to another day.
  expiresAt: z.iso
    .date("Date is required")
    .refine((value) => value >= "2000-01-01" && value <= "2100-12-31", "Check the year"),
  provider: z.string().trim().max(80),
  reference: z.string().trim().max(60),
})

export type CarDocumentInput = z.infer<typeof carDocumentSchema>
