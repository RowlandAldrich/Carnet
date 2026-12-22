import type { Metadata } from "next"

import { findUsableResetToken } from "@/lib/queries/password-reset"
import { ResetPasswordForm } from "@/components/auth/reset-password-form"

export const metadata: Metadata = {
  title: "Set a new password - Carnet",
  // The token is in the URL: keep it out of referrers to other sites.
  referrer: "no-referrer",
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { token } = await searchParams
  const value = typeof token === "string" ? token : ""
  const valid = (await findUsableResetToken(value)) !== null

  return <ResetPasswordForm token={value} initiallyValid={valid} />
}
