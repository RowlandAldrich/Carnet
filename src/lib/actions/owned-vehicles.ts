"use server"

import { revalidatePath } from "next/cache"

import { db } from "@/lib/db"
import { requireUser } from "@/lib/auth-utils"
import { ownedVehicleSchema } from "@/lib/validators/owned-vehicle"
import { normalizeLicensePlate } from "@/lib/utils/license-plate"

export type ActionResult =
  | { success: true }
  | { success: false; error: string }

/** Creates a new owned vehicle for the current user. Rejects duplicate plates. */
export async function createOwnedVehicle(
  values: unknown
): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = ownedVehicleSchema.safeParse(values)
  if (!parsed.success) {
    return { success: false, error: "Please check the form and try again." }
  }

  const { make, model, year, licensePlate } = parsed.data
  const normalizedPlate = normalizeLicensePlate(licensePlate)

  const existing = await db.ownedVehicle.findFirst({
    where: { userId: user.id, licensePlate: normalizedPlate },
    select: { id: true },
  })
  if (existing) {
    return { success: false, error: "You already have a car with this plate." }
  }

  try {
    await db.ownedVehicle.create({
      data: { userId: user.id, make, model, year, licensePlate: normalizedPlate },
    })
  } catch {
    return {
      success: false,
      error: "Something went wrong saving the car. Please try again.",
    }
  }

  revalidatePath("/dashboard")
  return { success: true }
}

/** Updates an owned vehicle. Rejects if another car already has the new plate. */
export async function updateOwnedVehicle(
  id: string,
  values: unknown
): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = ownedVehicleSchema.safeParse(values)
  if (!parsed.success) {
    return { success: false, error: "Please check the form and try again." }
  }

  const existing = await db.ownedVehicle.findFirst({
    where: { id, userId: user.id },
    select: { id: true },
  })
  if (!existing) {
    return { success: false, error: "Car not found." }
  }

  const { make, model, year, licensePlate } = parsed.data
  const normalizedPlate = normalizeLicensePlate(licensePlate)

  const plateConflict = await db.ownedVehicle.findFirst({
    where: { userId: user.id, licensePlate: normalizedPlate, NOT: { id } },
    select: { id: true },
  })
  if (plateConflict) {
    return {
      success: false,
      error: "You already have another car with this plate.",
    }
  }

  try {
    await db.ownedVehicle.update({
      where: { id },
      data: { make, model, year, licensePlate: normalizedPlate },
    })
  } catch {
    return {
      success: false,
      error: "Something went wrong updating the car. Please try again.",
    }
  }

  revalidatePath("/dashboard")
  return { success: true }
}

/** Deletes an owned vehicle scoped to the current user. */
export async function deleteOwnedVehicle(id: string): Promise<ActionResult> {
  const user = await requireUser()

  try {
    const result = await db.ownedVehicle.deleteMany({
      where: { id, userId: user.id },
    })
    if (result.count === 0) {
      return { success: false, error: "Car not found." }
    }
  } catch {
    return {
      success: false,
      error: "Something went wrong deleting the car. Please try again.",
    }
  }

  revalidatePath("/dashboard")
  return { success: true }
}
