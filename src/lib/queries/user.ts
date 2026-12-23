import "server-only"

import type { Currency } from "@prisma/client"
import { db } from "@/lib/db"

export interface UserSettings {
  /** Null when the user has not picked one: the interface language decides. */
  currency: Currency | null
}

/** Per-account preferences. Falls back to defaults if the user row is missing. */
export async function getUserSettings(userId: string): Promise<UserSettings> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { currency: true },
  })
  return { currency: user?.currency ?? null }
}
