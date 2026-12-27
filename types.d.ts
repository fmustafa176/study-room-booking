import type { Role } from "@/lib/types";

declare module "next-auth" {
  interface User {
    role: Role;
    accessToken: string;
  }
  interface Session {
    user: { id: string; name: string; role: Role };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: Role;
    accessToken: string;
  }
}
