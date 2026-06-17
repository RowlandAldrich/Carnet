import { Prisma } from "@prisma/client"
import { db } from "@/lib/db"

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
