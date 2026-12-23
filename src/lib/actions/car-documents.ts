"use server"

import { revalidatePath } from "next/cache"

import { db } from "@/lib/db"
import { requireUser } from "@/lib/auth-utils"
import { toDateOnly } from "@/lib/utils/car-documents"
import { carDocumentSchema, carDocumentTypeSchema } from "@/lib/validators/car-document"

export type CarDocumentResult = { success: boolean }

/** Creates or replaces a car's document of the given type. */
export async function saveCarDocument(
  vehicleId: string,
  type: unknown,
  values: unknown
): Promise<CarDocumentResult> {
  const user = await requireUser()

  const parsedType = carDocumentTypeSchema.safeParse(type)
  const parsed = carDocumentSchema.safeParse(values)
  if (!parsedType.success || !parsed.success) return { success: false }

  try {
    const vehicle = await db.ownedVehicle.findFirst({
      where: { id: vehicleId, userId: user.id },
      select: { id: true, documents: { where: { type: parsedType.data } } },
    })
    if (!vehicle) return { success: false }

    const data = {
      expiresAt: new Date(parsed.data.expiresAt),
      provider: parsed.data.provider || null,
      reference: parsed.data.reference || null,
    }
    const current = vehicle.documents[0]
    const isNewDate = !current || toDateOnly(current.expiresAt) !== parsed.data.expiresAt

    await db.carDocument.upsert({
      where: { ownedVehicleId_type: { ownedVehicleId: vehicle.id, type: parsedType.data } },
      create: { ownedVehicleId: vehicle.id, type: parsedType.data, ...data },
      // A new date starts a new round of reminders.
      update: isNewDate ? { ...data, lastReminderDays: null } : data,
    })
  } catch (error) {
    console.error("[car-documents] saving failed", error)
    return { success: false }
  }

  revalidatePath("/dashboard", "layout")
  return { success: true }
}

/** Removes a car's document, scoped to the current user's cars. */
export async function deleteCarDocument(
  vehicleId: string,
  type: unknown
): Promise<CarDocumentResult> {
  const user = await requireUser()

  const parsedType = carDocumentTypeSchema.safeParse(type)
  if (!parsedType.success) return { success: false }

  try {
    const { count } = await db.carDocument.deleteMany({
      where: {
        type: parsedType.data,
        ownedVehicle: { id: vehicleId, userId: user.id },
      },
    })
    if (count === 0) return { success: false }
  } catch (error) {
    console.error("[car-documents] deleting failed", error)
    return { success: false }
  }

  revalidatePath("/dashboard", "layout")
  return { success: true }
}
