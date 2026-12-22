import type { NextAuthConfig } from "next-auth"

/**
 * Edge-safe Auth.js configuration. Contains no database or Node-only code so it
 * can run inside Next.js middleware. The Credentials provider and bcrypt logic
 * live in `auth.ts`, which runs only in the Node.js runtime.
 */
// Signed-in users are sent to the dashboard from these. /reset-password is left
// open on purpose: a reset link from email must work even when signed in.
const AUTH_PAGES = ["/login", "/signup", "/forgot-password"]

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard")
      const isOnAuthPage = AUTH_PAGES.includes(nextUrl.pathname)

      if (isOnDashboard) {
        return isLoggedIn
      }

      if (isLoggedIn && isOnAuthPage) {
        return Response.redirect(new URL("/dashboard", nextUrl))
      }

      return true
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    session({ session, token }) {
      if (token.id && session.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },
  providers: [],
} satisfies NextAuthConfig
