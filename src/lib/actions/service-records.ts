"use server"

import { revalidatePath } from "next/cache"

import { db } from "@/lib/db"
import { requireUser } from "@/lib/auth-utils"
import { serviceRecordSchema } from "@/lib/validators/service-record"
import { normalizeLicensePlate } from "@/lib/utils/license-plate"
import { isCurrency, toMinorUnits, type CurrencyCode } from "@/lib/utils/format"
import {
  getVehicleWithHistory,
  type VehicleWithHistory,
} from "@/lib/queries/vehicles"

/** Empty fields are stored as null; amounts go in as minor units. */
function costAndMileage(values: {
  mileage?: number
  laborCost?: number
  partsCost?: number
}) {
  return {
    mileage: values.mileage ?? null,
    laborCost: values.laborCost === undefined ? null : toMinorUnits(values.laborCost),
    partsCost: values.partsCost === undefined ? null : toMinorUnits(values.partsCost),
  }
}

export type ActionResult =
  | { success: true; id?: string }
  | { success: false; error: string }

/**
 * Creates a service record. The vehicle is deduplicated per user by normalized
 * license plate: an existing vehicle is reused (and its details refreshed),
 * otherwise a new vehicle is created. Both run in a single transaction.
 */
export async function createServiceRecord(
  values: unknown,
  currency: CurrencyCode
): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = serviceRecordSchema.safeParse(values)
  if (!parsed.success || !isCurrency(currency)) {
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
    mileage,
    laborCost,
    partsCost,
  } = parsed.data
  const normalizedPlate = normalizeLicensePlate(licensePlate)

  let createdId: string
  try {
    createdId = await db.$transaction(async (tx) => {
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

      const record = await tx.serviceRecord.create({
        data: {
          userId: user.id,
          vehicleId: vehicle.id,
          clientName,
          description,
          serviceDate,
          ...costAndMileage({ mileage, laborCost, partsCost }),
          currency,
        },
        select: { id: true },
      })
      return record.id
    })
  } catch {
    return {
      success: false,
      error: "Something went wrong saving the record. Please try again.",
    }
  }

  revalidatePath("/dashboard")
  return { success: true, id: createdId }
}

/**
 * Updates an existing service record owned by the current user. The vehicle is
 * re-resolved by normalized license plate using the same upsert-by-plate logic
 * as creation, so changing the plate can reassign the record to a different (or
 * newly created) vehicle. Both operations run in a single transaction.
 */
export async function updateServiceRecord(
  id: string,
  values: unknown,
  currency: CurrencyCode
): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = serviceRecordSchema.safeParse(values)
  if (!parsed.success || !isCurrency(currency)) {
    return { success: false, error: "Please check the form and try again." }
  }

  const existing = await db.serviceRecord.findFirst({
    where: { id, userId: user.id },
    select: { id: true },
  })
  if (!existing) {
    return { success: false, error: "Record not found." }
  }

  const {
    make,
    model,
    year,
    licensePlate,
    clientName,
    description,
    serviceDate,
    mileage,
    laborCost,
    partsCost,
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

      await tx.serviceRecord.update({
        where: { id },
        data: {
          vehicleId: vehicle.id,
          clientName,
          description,
          serviceDate,
          ...costAndMileage({ mileage, laborCost, partsCost }),
          currency,
        },
      })
    })
  } catch {
    return {
      success: false,
      error: "Something went wrong updating the record. Please try again.",
    }
  }

  revalidatePath("/dashboard")
  return { success: true }
}

/**
 * Deletes a service record owned by the current user. The delete is scoped by
 * userId so a record can never be removed by another user. Any vehicle that
 * ends up with no remaining records is intentionally left in place.
 */
export async function deleteServiceRecord(id: string): Promise<ActionResult> {
  const user = await requireUser()

  try {
    const result = await db.serviceRecord.deleteMany({
      where: { id, userId: user.id },
    })
    if (result.count === 0) {
      return { success: false, error: "Record not found." }
    }
  } catch {
    return {
      success: false,
      error: "Something went wrong deleting the record. Please try again.",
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
