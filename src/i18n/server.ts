import "server-only"

import { cookies } from "next/headers"
import { getDictionary } from "./dictionaries"
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES, type Locale } from "./types"

export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value
  return LOCALES.includes(value as Locale) ? (value as Locale) : DEFAULT_LOCALE
}

export async function getServerDict() {
  const locale = await getLocale()
  const dict = await getDictionary(locale)
  return { dict, locale }
}
