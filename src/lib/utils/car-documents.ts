import type { CarDocumentType } from "@prisma/client"

import type { Locale } from "@/i18n/types"

export const CAR_DOCUMENT_TYPES = [
  "RCA",
  "ITP",
  "ROVINIETA",
  "ROAD_TAX",
] as const satisfies readonly CarDocumentType[]

/** Official pages to check a document or, for the vehicle tax, to pay it. */
export const OFFICIAL_LINKS: Record<CarDocumentType, string> = {
  RCA: "https://www.aida.info.ro/",
  ITP: "https://prog.rarom.ro/rarpol/rarpol.asp",
  ROVINIETA: "https://www.erovinieta.ro/",
  ROAD_TAX: "https://www.ghiseul.ro/",
}

/** Days before expiry when a reminder goes out, soonest first. */
const REMINDER_DAYS = [1, 7, 30] as const
const SOON_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

export type DocumentStatus = "ok" | "soon" | "expired"

/** Today's calendar date in Romania as yyyy-MM-dd, wherever the code runs. */
export function todayInRomania(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Bucharest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
}

/** Date-only database values arrive as UTC midnight. */
export function toDateOnly(date: Date | string): string {
  return new Date(date).toISOString().slice(0, 10)
}

/** Whole days until expiry; 0 on the last valid day, negative once expired. */
export function daysUntil(expiresAt: Date | string, today: string = todayInRomania()): number {
  return Math.round((Date.parse(toDateOnly(expiresAt)) - Date.parse(today)) / DAY_MS)
}

export function documentStatus(daysLeft: number): DocumentStatus {
  if (daysLeft < 0) return "expired"
  return daysLeft <= SOON_DAYS ? "soon" : "ok"
}

/** The document that expires (or expired) first. */
export function mostUrgent<T extends { expiresAt: Date | string }>(documents: T[]): T | null {
  return documents.reduce<T | null>(
    (first, doc) =>
      !first || toDateOnly(doc.expiresAt) < toDateOnly(first.expiresAt) ? doc : first,
    null
  )
}

/**
 * The reminder step to send now, or null. After a missed run only the closest
 * step is sent, and no step is sent twice.
 */
export function dueReminder(daysLeft: number, lastReminderDays: number | null): number | null {
  if (daysLeft < 0) return null
  const step = REMINDER_DAYS.find((days) => daysLeft <= days)
  if (step === undefined) return null
  return lastReminderDays !== null && lastReminderDays <= step ? null : step
}

/** Formats a date-only value without shifting it into the local time zone. */
export function formatDateOnly(date: Date | string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(date)
  )
}
