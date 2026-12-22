"use server"

import { revalidatePath } from "next/cache"
import type { Currency } from "@prisma/client"

import { db } from "@/lib/db"
import { requireUser } from "@/lib/auth-utils"

const CURRENCIES: Currency[] = ["RON", "HUF", "EUR"]

/** Changes the account's display currency. Stored amounts are not converted. */
export async function setCurrency(currency: Currency): Promise<void> {
  if (!CURRENCIES.includes(currency)) return
  const user = await requireUser()
  await db.user.update({ where: { id: user.id }, data: { currency } })
  revalidatePath("/dashboard")
}
