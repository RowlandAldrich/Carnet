import "server-only"

import bcrypt from "bcryptjs"

const PASSWORD_SALT_ROUNDS = 12

/** Hashes a password for storage. Shared by sign-up and password reset. */
export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, PASSWORD_SALT_ROUNDS)
}
