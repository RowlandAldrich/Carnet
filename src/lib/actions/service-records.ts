"use server"

import { revalidatePath } from "next/cache"

import { db } from "@/lib/db"
import { requireUser } from "@/lib/auth-utils"
import { serviceRecordSchema } from "@/lib/validators/service-record"
import { normalizeLicensePlate } from "@/lib/utils/license-plate"
import {
  getVehicleWithHistory,
  type VehicleWithHistory,
} from "@/lib/queries/vehicles"

export type ActionResult =
  | { success: true }
  | { success: false; error: string }

/**
 * Creates a service record. The vehicle is deduplicated per user by normalized
 * license plate: an existing vehicle is reused (and its details refreshed),
 * otherwise a new vehicle is created. Both run in a single transaction.
 */
export async function createServiceRecord(
  values: unknown
): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = serviceRecordSchema.safeParse(values)
  if (!parsed.success) {
    return { success: false, error: "Please check the form and try again." }
  }

  const {
    make,
    model,
    year,
    licensePlate,
    clientName,
    description,
    serviceDate,
  } = parsed.data
  const normalizedPlate = normalizeLicensePlate(licensePlate)

  try {
    await db.$transaction(async (tx) => {
      const vehicle = await tx.vehicle.upsert({
        where: {
          userId_licensePlate: {
            userId: user.id,
            licensePlate: normalizedPlate,
          },
        },
        update: { make, model, year },
        create: {
          userId: user.id,
          make,
          model,
          year,
          licensePlate: normalizedPlate,
        },
      })

      await tx.serviceRecord.create({
        data: {
          userId: user.id,
          vehicleId: vehicle.id,
          clientName,
          description,
          serviceDate,
        },
      })
    })
  } catch {
    return {
      success: false,
      error: "Something went wrong saving the record. Please try again.",
    }
  }

  revalidatePath("/dashboard")
  return { success: true }
}

/** Fetches a vehicle's full service history for the current user. */
export async function fetchVehicleHistory(
  vehicleId: string
): Promise<VehicleWithHistory | null> {
  const user = await requireUser()
  return getVehicleWithHistory(vehicleId, user.id)
}
