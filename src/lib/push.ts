import "server-only"

import { sendNotification, WebPushError } from "web-push"

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
const privateKey = process.env.VAPID_PRIVATE_KEY
const subject = process.env.VAPID_SUBJECT

export interface PushMessage {
  title: string
  body: string
  /** Path inside the app to open on tap. */
  url: string
  /** A newer notification with the same tag replaces the older one. */
  tag: string
}

export function isPushConfigured(): boolean {
  return !!(publicKey && privateKey && subject)
}

/** "gone" means the browser dropped the subscription and it can be deleted. */
export async function sendPush(
  target: { endpoint: string; p256dh: string; auth: string },
  message: PushMessage
): Promise<"sent" | "gone" | "failed"> {
  if (!publicKey || !privateKey || !subject) return "failed"
  try {
    await sendNotification(
      { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
      JSON.stringify(message),
      { vapidDetails: { subject, publicKey, privateKey }, TTL: 24 * 60 * 60, timeout: 10_000 }
    )
    return "sent"
  } catch (error) {
    if (error instanceof WebPushError && (error.statusCode === 404 || error.statusCode === 410)) {
      return "gone"
    }
    // Endpoints are secrets, so log only the reason.
    console.error(
      "[push] sending failed",
      error instanceof WebPushError ? error.statusCode : (error as Error).message
    )
    return "failed"
  }
}
