import { type OwnedVehicle } from "@prisma/client"
import { db } from "@/lib/db"

export type { OwnedVehicle }

/** Returns all owned vehicles for a user, sorted by make. */
export async function getOwnedVehicles(userId: string): Promise<OwnedVehicle[]> {
  return db.ownedVehicle.findMany({
    where: { userId },
    orderBy: { make: "asc" },
  })
}
