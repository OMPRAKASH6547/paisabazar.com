import { authConfig } from "@/auth.config";
import NextAuth from "next-auth";

const { auth } = NextAuth(authConfig);

export const proxy = auth;
export default auth;

export const config = {
  matcher: [
    "/customer/:path*",
    "/provider/:path*",
    "/business/:path*",
    "/staff/:path*",
    "/admin/:path*",
  ],
};
