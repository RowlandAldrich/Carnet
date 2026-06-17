"use server"

import bcrypt from "bcryptjs"

import { db } from "@/lib/db"
import { signupSchema } from "@/lib/validators/auth"

export type ActionResult =
  | { success: true }
  | { success: false; error: string }

const PASSWORD_SALT_ROUNDS = 12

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

  const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS)

  await db.user.create({
    data: { name, email, passwordHash },
  })

  return { success: true }
}
