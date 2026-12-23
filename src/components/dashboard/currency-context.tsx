"use client"

import { createContext, useContext } from "react"

import {
  convertMinor,
  formatMoney,
  type CurrencyCode,
  type ExchangeRates,
} from "@/lib/utils/format"
import { useDict } from "@/i18n/context"

interface CurrencyContextValue {
  currency: CurrencyCode
  rates: ExchangeRates
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null)

export function CurrencyProvider({
  currency,
  rates,
  children,
}: CurrencyContextValue & { children: React.ReactNode }) {
  return <CurrencyContext.Provider value={{ currency, rates }}>{children}</CurrencyContext.Provider>
}

/** The display currency, plus helpers that convert stored amounts into it. */
export function useCurrency() {
  const context = useContext(CurrencyContext)
  if (!context) throw new Error("useCurrency must be used inside CurrencyProvider")
  const { currency, rates } = context
  const { locale } = useDict()
  const convert = (minor: number, from: CurrencyCode) => convertMinor(minor, from, currency, rates)
  return {
    currency,
    rates,
    convert,
    format: (minor: number, from: CurrencyCode) =>
      formatMoney(convert(minor, from), currency, locale),
  }
}
