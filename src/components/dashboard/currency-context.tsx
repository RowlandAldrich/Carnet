"use client"

import { createContext, useContext } from "react"

import { formatMoney, type CurrencyCode } from "@/lib/utils/format"
import { useDict } from "@/i18n/context"

const CurrencyContext = createContext<CurrencyCode>("RON")

export function CurrencyProvider({
  currency,
  children,
}: {
  currency: CurrencyCode
  children: React.ReactNode
}) {
  return <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>
}

/** The account currency plus a formatter bound to it and the current language. */
export function useCurrency() {
  const currency = useContext(CurrencyContext)
  const { locale } = useDict()
  return {
    currency,
    format: (minor: number) => formatMoney(minor, currency, locale),
  }
}
