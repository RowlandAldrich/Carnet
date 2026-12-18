export const LOCALES = ["en", "ro", "hu"] as const
export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = "en"

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  ro: "Română",
  hu: "Magyar",
}

export const LOCALE_COOKIE = "NEXT_LOCALE"
