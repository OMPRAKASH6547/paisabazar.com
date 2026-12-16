import { authConfig } from "@/auth.config";
import { dbConnect } from "@/lib/db/connect";
import { User } from "@/models/User";
import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  trustHost: true,
  providers: [
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "")
          .toLowerCase()
          .trim();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        await dbConnect();
        const user = await User.findOne({ email }).select("+passwordHash");
        if (!user || user.status === "suspended") return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        let providerId = user.provider ? String(user.provider) : null;
        let businessId = user.business ? String(user.business) : null;
        if (!providerId && (user.role === "staff" || user.role === "branch_manager")) {
          const { Staff } = await import("@/models/Staff");
          const staff = await Staff.findOne({ user: user._id, status: "active" });
          if (staff?.provider) providerId = String(staff.provider);
          if (staff?.business) businessId = String(staff.business);
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          providerId,
          businessId,
        };
      },
    }),
  ],
});
