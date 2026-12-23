import { createHash, timingSafeEqual } from "node:crypto"

import { db } from "@/lib/db"
import { isPushConfigured, sendPush } from "@/lib/push"
import {
  daysUntil,
  dueReminder,
  formatDateOnly,
  todayInRomania,
} from "@/lib/utils/car-documents"
import { getDictionary } from "@/i18n/dictionaries"
import { LOCALES, DEFAULT_LOCALE, type Locale } from "@/i18n/types"
import { fmt } from "@/i18n/utils"

export const maxDuration = 60

const BATCH_SIZE = 10

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const hash = (value: string) => createHash("sha256").update(value).digest()
  return timingSafeEqual(
    hash(request.headers.get("authorization") ?? ""),
    hash(`Bearer ${secret}`)
  )
}

/** Called once a day by Vercel Cron (see vercel.json). */
export async function GET(request: Request) {
  if (!isAuthorized(request)) return new Response("Unauthorized", { status: 401 })
  if (!isPushConfigured()) {
    console.error("[expiry-reminders] VAPID keys are not configured")
    return new Response("Push is not configured", { status: 500 })
  }

  const today = todayInRomania()
  const from = new Date(today)
  const to = new Date(from.getTime() + 30 * 24 * 60 * 60 * 1000)

  const documents = await db.carDocument.findMany({
    where: {
      expiresAt: { gte: from, lte: to },
      ownedVehicle: { user: { pushSubscriptions: { some: {} } } },
    },
    include: { ownedVehicle: { include: { user: { include: { pushSubscriptions: true } } } } },
    orderBy: { expiresAt: "asc" },
  })
  const due = documents.flatMap((doc) => {
    const step = dueReminder(daysUntil(doc.expiresAt, today), doc.lastReminderDays)
    return step === null ? [] : [{ doc, step }]
  })

  let reminded = 0
  const gone = new Set<string>()

  async function remind({ doc, step }: (typeof due)[number]) {
    const car = doc.ownedVehicle
    const results = await Promise.all(
      car.user.pushSubscriptions.map(async (subscription) => {
        const locale: Locale = LOCALES.includes(subscription.locale as Locale)
          ? (subscription.locale as Locale)
          : DEFAULT_LOCALE
        const d = (await getDictionary(locale)).dashboard.carDocs
        const result = await sendPush(subscription, {
          title: fmt(d.pushTitle, { doc: d.types[doc.type].short, plate: car.licensePlate }),
          body: fmt(doc.type === "ROAD_TAX" ? d.pushBodyDue : d.pushBody, {
            date: formatDateOnly(doc.expiresAt, locale),
          }),
          url: `/dashboard/cars/${car.id}`,
          tag: `${car.id}-${doc.type}`,
        })
        if (result === "gone") gone.add(subscription.id)
        return result
      })
    )
    if (!results.includes("sent")) return
    reminded++
    // Skip the mark if the date was edited while sending.
    await db.carDocument.updateMany({
      where: { id: doc.id, expiresAt: doc.expiresAt },
      data: { lastReminderDays: step },
    })
  }

  for (let i = 0; i < due.length; i += BATCH_SIZE) {
    await Promise.all(due.slice(i, i + BATCH_SIZE).map(remind))
  }
  if (gone.size > 0) {
    await db.pushSubscription.deleteMany({ where: { id: { in: [...gone] } } })
  }

  return Response.json({ due: due.length, reminded, removedSubscriptions: gone.size })
}
