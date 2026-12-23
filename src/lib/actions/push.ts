"use server"

import { z } from "zod"

import { db } from "@/lib/db"
import { requireUser } from "@/lib/auth-utils"
import { getLocale } from "@/i18n/server"

// The server sends requests to these addresses, so only real push services are
// accepted: Google, Mozilla, Apple and Microsoft.
const PUSH_HOSTS =
  /^(fcm\.googleapis\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)*notify\.windows\.com)$/

const subscriptionSchema = z.object({
  endpoint: z
    .url()
    .max(2000)
    .refine((value) => {
      const url = new URL(value)
      return url.protocol === "https:" && url.port === "" && PUSH_HOSTS.test(url.hostname)
    }),
  keys: z.object({
    p256dh: z.string().regex(/^[\w-]{80,100}=*$/),
    auth: z.string().regex(/^[\w-]{20,30}=*$/),
  }),
})

/** Links this browser to the current account and interface language. */
export async function savePushSubscription(subscription: unknown): Promise<{ success: boolean }> {
  const user = await requireUser()
  const parsed = subscriptionSchema.safeParse(subscription)
  if (!parsed.success) return { success: false }

  const { endpoint, keys } = parsed.data
  const data = { userId: user.id, p256dh: keys.p256dh, auth: keys.auth, locale: await getLocale() }
  try {
    await db.pushSubscription.upsert({
      where: { endpoint },
      create: { endpoint, ...data },
      update: data,
    })
  } catch (error) {
    console.error("[push] saving subscription failed", error)
    return { success: false }
  }
  return { success: true }
}

export async function deletePushSubscription(endpoint: string): Promise<void> {
  const user = await requireUser()
  if (typeof endpoint !== "string") return
  await db.pushSubscription.deleteMany({ where: { endpoint, userId: user.id } })
}
