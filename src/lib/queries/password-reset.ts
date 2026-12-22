import "server-only"

import { createHash } from "node:crypto"

import { db } from "@/lib/db"

/** Only this hash is stored, never the token from the link. */
export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

/** Finds a reset token that is neither used nor expired. */
export async function findUsableResetToken(token: string) {
  if (!token) return null
  const record = await db.passwordResetToken.findUnique({
    where: { tokenHash: hashResetToken(token) },
  })
  if (!record || record.usedAt || record.expiresAt < new Date()) return null
  return record
}
