import type { NextAuthConfig } from "next-auth"

/**
 * Edge-safe Auth.js configuration. Contains no database or Node-only code so it
 * can run inside Next.js middleware. The Credentials provider and bcrypt logic
 * live in `auth.ts`, which runs only in the Node.js runtime.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard")
      const isOnAuthPage =
        nextUrl.pathname === "/login" || nextUrl.pathname === "/signup"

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
