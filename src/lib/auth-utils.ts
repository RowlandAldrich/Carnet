import { redirect } from "next/navigation"
import { auth } from "@/auth"

/** Returns the current session user, or null if not authenticated. */
export async function getCurrentUser() {
  const session = await auth()
  return session?.user ?? null
}

/**
 * Ensures a user is authenticated. Redirects to /login when not.
 * Returns the authenticated user (with a guaranteed id).
 */
export async function requireUser() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/login")
  }
  return session.user
}
