import "server-only"

import nodemailer from "nodemailer"

import { getDictionary } from "@/i18n/dictionaries"
import { fmt } from "@/i18n/utils"
import type { Locale } from "@/i18n/types"

const smtpUser = process.env.SMTP_USER
const smtpPass = process.env.SMTP_PASS
const mailFrom = process.env.MAIL_FROM ?? (smtpUser ? `Carnet <${smtpUser}>` : undefined)

// Gmail over SMTPS. SMTP_PASS is a Google "app password", not the account password.
const transport =
  smtpUser && smtpPass
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST ?? "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT ?? 465),
        secure: true,
        auth: { user: smtpUser, pass: smtpPass },
      })
    : null

/** Base URL for links in emails. Never derived from request headers. */
export function appUrl(path: string): string {
  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "")
  return `${base}${path}`
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

const DISPLAY_FONT = "'Barlow Condensed', 'Arial Narrow', Arial, sans-serif"
const BODY_FONT = "'Atkinson Hyperlegible', Arial, Helvetica, sans-serif"

interface PasswordResetEmail {
  to: string
  url: string
  locale: Locale
}

/**
 * Sends the password reset link. Without SMTP settings (local development)
 * the link is printed to the server console instead.
 */
export async function sendPasswordResetEmail({ to, url, locale }: PasswordResetEmail) {
  const t = (await getDictionary(locale)).auth.email
  const intro = fmt(t.intro, { email: to })

  if (!transport || !mailFrom) {
    // Live reset links must never end up in production logs.
    if (process.env.NODE_ENV === "production") {
      throw new Error("SMTP_USER and SMTP_PASS must be set to send email.")
    }
    console.info(`[mail] SMTP not configured. Password reset link for ${to}:\n${url}`)
    return
  }

  const text = [t.heading, "", intro, "", url, "", t.expiry, t.ignore].join("\n")

  // Table layout and inline styles: the only things email clients reliably render.
  const html = `<!DOCTYPE html>
<html lang="${locale}">
<body style="margin:0;padding:0;background:#eef1ec;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1ec;padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
<tr><td style="padding:0 0 16px 0;">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td style="border:2px solid #111827;border-radius:3px;padding:0;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="background:#003399;width:8px;height:28px;font-size:0;line-height:0;">&nbsp;</td>
        <td style="background:#ffffff;width:24px;height:28px;text-align:center;font:700 18px/28px ${DISPLAY_FONT};color:#111827;">C</td>
      </tr></table>
    </td>
    <td style="padding-left:8px;font:700 24px/28px ${DISPLAY_FONT};color:#1c2430;">Carnet</td>
  </tr></table>
</td></tr>
<tr><td style="background:#f8faf6;border:1px solid #c5cec4;border-radius:3px;padding:28px 24px;">
  <h1 style="margin:0 0 12px 0;font:700 28px/1.1 ${DISPLAY_FONT};color:#1c2430;">${escapeHtml(t.heading)}</h1>
  <p style="margin:0 0 24px 0;font:400 16px/1.55 ${BODY_FONT};color:#1c2430;">${escapeHtml(intro)}</p>
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td style="background:#2f5d50;border-radius:6px;">
      <a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 20px;font:700 16px/1 ${BODY_FONT};color:#f8faf6;text-decoration:none;">${escapeHtml(t.button)}</a>
    </td>
  </tr></table>
  <p style="margin:24px 0 4px 0;font:400 14px/1.5 ${BODY_FONT};color:#56616a;">${escapeHtml(t.linkHint)}</p>
  <p style="margin:0 0 24px 0;font:400 14px/1.5 ${BODY_FONT};word-break:break-all;"><a href="${escapeHtml(url)}" style="color:#2f5d50;">${escapeHtml(url)}</a></p>
  <p style="margin:0;padding-top:16px;border-top:1px solid #c5cec4;font:400 14px/1.5 ${BODY_FONT};color:#56616a;">${escapeHtml(t.expiry)} ${escapeHtml(t.ignore)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`

  await transport.sendMail({ from: mailFrom, to, subject: t.subject, text, html })
}
