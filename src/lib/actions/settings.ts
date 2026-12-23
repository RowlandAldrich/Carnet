"use server"

import { revalidatePath } from "next/cache"

import { db } from "@/lib/db"
import { requireUser } from "@/lib/auth-utils"
import { isCurrency, type CurrencyCode } from "@/lib/utils/format"

/** Changes the account's display currency. Null follows the interface language. */
export async function setCurrency(currency: CurrencyCode | null): Promise<void> {
  if (currency !== null && !isCurrency(currency)) return
  const user = await requireUser()
  await db.user.update({ where: { id: user.id }, data: { currency } })
  revalidatePath("/dashboard", "layout")
}
