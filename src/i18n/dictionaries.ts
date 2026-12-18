import "server-only"

import { DEFAULT_LOCALE, type Locale } from "./types"
import type en from "./messages/en.json"

export type Dictionary = typeof en

const loaders: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./messages/en.json").then((m) => m.default),
  ro: () => import("./messages/ro.json").then((m) => m.default),
  hu: () => import("./messages/hu.json").then((m) => m.default),
}

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return loaders[locale]?.() ?? loaders[DEFAULT_LOCALE]()
}

/** Replaces {key} placeholders in a string. */
export function fmt(str: string, vars: Record<string, string | number>): string {
  return str.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? `{${key}}`))
}
