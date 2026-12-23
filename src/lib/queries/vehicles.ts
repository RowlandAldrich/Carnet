import { Prisma, type ServiceRecord } from "@prisma/client"
import { db } from "@/lib/db"
import { plateKey } from "@/lib/utils/license-plate"

export type VehicleWithHistory = Prisma.VehicleGetPayload<{
  include: { serviceRecords: true }
}>

/** Returns the distinct vehicle makes for a user, for filter dropdowns. */
export async function getUserVehicleMakes(userId: string): Promise<string[]> {
  const vehicles = await db.vehicle.findMany({
    where: { userId },
    select: { make: true },
    distinct: ["make"],
    orderBy: { make: "asc" },
  })
  return vehicles.map((vehicle) => vehicle.make)
}

/**
 * Returns a single vehicle (scoped to the user) with its full service history,
 * newest first. Returns null if the vehicle does not belong to the user.
 */
export async function getVehicleWithHistory(
  vehicleId: string,
  userId: string
): Promise<VehicleWithHistory | null> {
  return db.vehicle.findFirst({
    where: { id: vehicleId, userId },
    include: {
      serviceRecords: { orderBy: { serviceDate: "desc" } },
    },
  })
}

/**
 * Service records the user logged for a plate, newest first. Spaces and dashes
 * are ignored, so "B 12 ABC" and "B12ABC" are the same car.
 */
export async function getServiceHistoryByPlate(
  licensePlate: string,
  userId: string
): Promise<ServiceRecord[]> {
  const vehicles = await db.vehicle.findMany({
    where: { userId },
    select: { id: true, licensePlate: true },
  })
  const key = plateKey(licensePlate)
  const ids = vehicles.filter((v) => plateKey(v.licensePlate) === key).map((v) => v.id)
  if (ids.length === 0) return []
  return db.serviceRecord.findMany({
    where: { userId, vehicleId: { in: ids } },
    orderBy: { serviceDate: "desc" },
  })
}
