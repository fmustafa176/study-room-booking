import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { randomUUID } from "node:crypto";
import { apiFetch } from "./api";
import { CORRELATION_HEADER } from "./logger";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Campus account",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.username || !credentials.password) return null;
        const res = await apiFetch("/api/v1/auth/login", {
          method: "POST",
          body: JSON.stringify({ username: credentials.username, password: credentials.password }),
          cache: "no-store",
          correlationId: req.headers?.[CORRELATION_HEADER] ?? randomUUID(),
        }).catch(() => null);
        if (!res || res.status >= 500) throw new Error("ServiceUnavailable");
        if (!res.ok) return null;
        const { accessToken, user } = await res.json();
        return { id: String(user.id ?? user.username), name: user.username, role: user.role, accessToken };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    // The access token stays in the encrypted cookie; the browser only sees the role.
    session({ session, token }) {
      session.user = { id: token.sub ?? "", name: token.name ?? "", role: token.role };
      return session;
    },
  },
};
