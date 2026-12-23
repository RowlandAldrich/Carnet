import { format } from "date-fns"

import type { Locale } from "@/i18n/types"

/** Formats a date as e.g. "Jun 17, 2026". */
export function formatDate(date: Date | string): string {
  return format(new Date(date), "MMM d, yyyy")
}

/** Formats a date for an <input type="date"> value (yyyy-MM-dd). */
export function toDateInputValue(date: Date | string): string {
  return format(new Date(date), "yyyy-MM-dd")
}

/** Returns initials (max 2 chars) from a name, for avatars. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part.charAt(0).toUpperCase()).join("") || "?"
}

export const CURRENCIES = ["RON", "HUF", "EUR"] as const
export type CurrencyCode = (typeof CURRENCIES)[number]

export function isCurrency(value: unknown): value is CurrencyCode {
  return CURRENCIES.includes(value as CurrencyCode)
}

/** Display currency for users who have not picked one themselves. */
export const LOCALE_CURRENCY: Record<Locale, CurrencyCode> = { en: "EUR", ro: "RON", hu: "HUF" }

export interface ExchangeRates {
  /** Day the rates were published, yyyy-MM-dd. */
  date: string
  /** How much one euro is worth in each currency. */
  perEuro: Record<CurrencyCode, number>
}

/** Converts for display only; the result is not rounded and must not be stored. */
export function convertMinor(
  minor: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: ExchangeRates
): number {
  if (from === to) return minor
  return (minor / rates.perEuro[from]) * rates.perEuro[to]
}

/** Amounts are stored as integers in the currency's minor unit (bani, fillér, cent). */
export function toMinorUnits(amount: number): number {
  return Math.round(amount * 100)
}

export function fromMinorUnits(minor: number): number {
  return minor / 100
}

/** Formats a stored amount, e.g. "850,00 lei", "1 250 Ft", "€85.00". */
export function formatMoney(minor: number, currency: CurrencyCode, locale: string): string {
  const digits = currency === "HUF" ? 0 : 2
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(fromMinorUnits(minor))
}

/** Formats an odometer reading, e.g. "128 450 km". */
export function formatMileage(km: number, locale: string): string {
  return `${new Intl.NumberFormat(locale).format(km)} km`
}

/** Total of a record's costs in minor units, or null when no cost was logged. */
export function totalCost(laborCost: number | null, partsCost: number | null): number | null {
  if (laborCost === null && partsCost === null) return null
  return (laborCost ?? 0) + (partsCost ?? 0)
}
