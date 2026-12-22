"use server"

import { db } from "@/lib/db"
import { hashPassword } from "@/lib/password"
import { signupSchema } from "@/lib/validators/auth"
import { getLocale } from "@/i18n/server"
import type { Locale } from "@/i18n/types"

// New accounts start with the currency that matches their language.
const DEFAULT_CURRENCY = { hu: "HUF", ro: "RON", en: "EUR" } as const satisfies Record<Locale, string>

export type ActionResult =
  | { success: true }
  | { success: false; error: string }

/**
 * Registers a new mechanic account. Validates input, enforces unique email,
 * and stores a bcrypt password hash. Sign-in happens client-side afterwards.
 */
export async function registerUser(values: unknown): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(values)
  if (!parsed.success) {
    return { success: false, error: "Please check the form and try again." }
  }

  const { name, email, password } = parsed.data

  const existingUser = await db.user.findUnique({ where: { email } })
  if (existingUser) {
    return {
      success: false,
      error: "An account with this email already exists.",
    }
  }

  const passwordHash = await hashPassword(password)

  await db.user.create({
    data: { name, email, passwordHash, currency: DEFAULT_CURRENCY[await getLocale()] },
  })

  return { success: true }
}
