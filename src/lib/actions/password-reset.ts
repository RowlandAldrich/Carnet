"use server"

import { randomBytes } from "node:crypto"

import { db } from "@/lib/db"
import { appUrl, sendPasswordResetEmail } from "@/lib/mail"
import { hashPassword } from "@/lib/password"
import { findUsableResetToken, hashResetToken } from "@/lib/queries/password-reset"
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validators/auth"
import { getLocale } from "@/i18n/server"

export type PasswordResetResult =
  | { success: true }
  | { success: false; error: "invalid" | "failed" }

const TOKEN_TTL_MS = 60 * 60 * 1000 // 1 hour
const RESEND_COOLDOWN_MS = 60 * 1000 // 1 minute

/**
 * Emails a one-time reset link if an account exists for the address.
 * The result is the same whether or not the account exists, so the form
 * cannot be used to find out which emails are registered.
 */
export async function requestPasswordReset(values: unknown): Promise<PasswordResetResult> {
  const parsed = forgotPasswordSchema.safeParse(values)
  if (!parsed.success) return { success: false, error: "invalid" }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } })
  if (!user) return { success: true }

  // Quietly skip if a link was just sent, to avoid flooding the inbox.
  const recent = await db.passwordResetToken.findFirst({
    where: {
      userId: user.id,
      usedAt: null,
      createdAt: { gt: new Date(Date.now() - RESEND_COOLDOWN_MS) },
    },
  })
  if (recent) return { success: true }

  const token = randomBytes(32).toString("base64url")

  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
    db.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashResetToken(token),
        expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
      },
    }),
  ])

  try {
    await sendPasswordResetEmail({
      to: user.email,
      url: appUrl(`/reset-password?token=${encodeURIComponent(token)}`),
      locale: await getLocale(),
    })
  } catch (error) {
    console.error("[password-reset] sending email failed", error)
    // Let the user retry straight away instead of waiting out the cooldown.
    await db.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } })
    return { success: false, error: "failed" }
  }

  return { success: true }
}

/** Sets a new password from a valid reset link. The link is spent afterwards. */
export async function resetPassword(values: unknown): Promise<PasswordResetResult> {
  const parsed = resetPasswordSchema.safeParse(values)
  if (!parsed.success) return { success: false, error: "invalid" }

  const record = await findUsableResetToken(parsed.data.token)
  if (!record) return { success: false, error: "invalid" }

  const passwordHash = await hashPassword(parsed.data.password)

  // Mark the token used only if it is still unused, so two parallel submits
  // cannot both succeed.
  const spent = await db.$transaction(async (tx) => {
    const { count } = await tx.passwordResetToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    })
    if (count === 0) return false
    await tx.user.update({ where: { id: record.userId }, data: { passwordHash } })
    await tx.passwordResetToken.deleteMany({
      where: { userId: record.userId, id: { not: record.id } },
    })
    return true
  })

  return spent ? { success: true } : { success: false, error: "invalid" }
}
