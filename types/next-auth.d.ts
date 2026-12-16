import type { Role } from "@/config/site";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: Role;
      providerId?: string | null;
      businessId?: string | null;
    };
  }

  interface User {
    id: string;
    role: Role;
    providerId?: string | null;
    businessId?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    providerId?: string | null;
    businessId?: string | null;
  }
}
