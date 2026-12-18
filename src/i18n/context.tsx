"use client"

import { createContext, useContext } from "react"
import type { Dictionary } from "./dictionaries"
import type { Locale } from "./types"

interface DictContextValue {
  dict: Dictionary
  locale: Locale
}

const DictContext = createContext<DictContextValue | null>(null)

export function DictProvider({
  dict,
  locale,
  children,
}: {
  dict: Dictionary
  locale: Locale
  children: React.ReactNode
}) {
  return (
    <DictContext.Provider value={{ dict, locale }}>
      {children}
    </DictContext.Provider>
  )
}

export function useDict(): DictContextValue {
  const ctx = useContext(DictContext)
  if (!ctx) throw new Error("useDict must be used within DictProvider")
  return ctx
}
