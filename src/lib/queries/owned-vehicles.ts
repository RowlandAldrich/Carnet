import type { CarDocument, CarDocumentType, OwnedVehicle } from "@prisma/client"
import { db } from "@/lib/db"

export type { CarDocument, CarDocumentType, OwnedVehicle }

export type OwnedVehicleWithDocuments = OwnedVehicle & { documents: CarDocument[] }

/** Returns all owned vehicles for a user with their documents, sorted by make. */
export async function getOwnedVehicles(userId: string): Promise<OwnedVehicleWithDocuments[]> {
  return db.ownedVehicle.findMany({
    where: { userId },
    include: { documents: true },
    orderBy: { make: "asc" },
  })
}

/** Returns one owned vehicle, or null if it does not belong to the user. */
export async function getOwnedVehicle(
  id: string,
  userId: string
): Promise<OwnedVehicleWithDocuments | null> {
  return db.ownedVehicle.findFirst({
    where: { id, userId },
    include: { documents: true },
  })
}
