import "server-only"

import type { ExchangeRates } from "@/lib/utils/format"

const ECB_DAILY_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml"

/** Used only when the ECB cannot be reached. Real ECB rates of the given day. */
const FALLBACK: ExchangeRates = { date: "2026-12-22", perEuro: { EUR: 1, RON: 5.349, HUF: 366.55 } }

function readRate(xml: string, currency: string): number {
  const rate = Number(xml.match(new RegExp(`currency=['"]${currency}['"]\\s+rate=['"]([\\d.]+)['"]`))?.[1])
  if (!(rate > 0)) throw new Error(`No ${currency} rate in the ECB feed`)
  return rate
}

/** Daily euro reference rates from the European Central Bank, cached for 6 hours. */
export async function getExchangeRates(): Promise<ExchangeRates> {
  try {
    const response = await fetch(ECB_DAILY_URL, {
      next: { revalidate: 6 * 60 * 60 },
      signal: AbortSignal.timeout(4000),
    })
    if (!response.ok) throw new Error(`ECB responded with ${response.status}`)
    const xml = await response.text()
    const date = xml.match(/time=['"](\d{4}-\d{2}-\d{2})['"]/)?.[1]
    if (!date) throw new Error("No date in the ECB feed")
    return { date, perEuro: { EUR: 1, RON: readRate(xml, "RON"), HUF: readRate(xml, "HUF") } }
  } catch (error) {
    console.error("[exchange-rates] using fallback rates", error)
    return FALLBACK
  }
}
