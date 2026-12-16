import { dashboardPath } from "@/lib/permissions";
import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isProtected =
        pathname.startsWith("/customer") ||
        pathname.startsWith("/provider") ||
        pathname.startsWith("/business") ||
        pathname.startsWith("/staff") ||
        pathname.startsWith("/admin");

      if (!isProtected) return true;
      if (!auth?.user) return false;

      if (pathname.startsWith("/admin") && auth.user.role !== "super_admin") {
        return Response.redirect(new URL(dashboardPath(auth.user.role), request.nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.providerId = user.providerId;
        token.businessId = user.businessId;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.providerId = token.providerId;
        session.user.businessId = token.businessId;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
