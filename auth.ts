import NextAuth from "next-auth"
import { UserRole } from "@prisma/client";
import { PrismaAdapter } from "@auth/prisma-adapter";

import { db } from "@/lib/db";
import authConfig from "@/auth.config";
import { getUserById } from "@/data/user";
import { generateTokens, revokeUserTokens, verifyRefreshToken } from "./lib/token";

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({ user, account }) {
      // Allow OAuth without email verification
      if (account?.provider !== "credentials") return true;

      const existingUser = await getUserById(Number(user.id));

      // Prevent sign in without email verification
      if (!existingUser) return false;

      return true;
    },
    async jwt({ token, user }) {
      // console.log("JWT callback", { token, user });

      const now = Math.floor(Date.now() / 1000);

      // On first login → generate tokens
      if (user) {
        const existingUser = await getUserById(Number(user.id));
        console.log(existingUser);

        const newTokens = await generateTokens(Number(user.id));

        if (user.id) {
          token.sub = user.id.toString();
        }
        token.accessToken = newTokens.accessToken;
        token.refreshToken = newTokens.refreshToken;
        token.accessTokenExpires = newTokens.accessTokenExpires;
        token.refreshTokenExpires = newTokens.refreshTokenExpires;
        const latestRole = existingUser?.roles.sort((a, b) => b.role.id - a.role.id)[0]?.role;
        token.role = latestRole;

        return token;
      }

      // If access token still valid
      if (typeof token.accessTokenExpires === "number" && now < token.accessTokenExpires) {
        return token;
      }

      // If access expired but refresh valid → issue new access
      if (token.refreshToken) {
        const dbRefresh = await verifyRefreshToken(Number(token.sub), token.refreshToken as string);
        if (dbRefresh) {
          const newTokens = await generateTokens(Number(token.sub), { onlyAccess: true });
          token.accessToken = newTokens.accessToken;
          token.accessTokenExpires = newTokens.accessTokenExpires;
          return token;
        }
      }
      // Refresh expired → revoke & force logout
      if (token.sub) {
        await revokeUserTokens(Number(token.sub));
      }
      return {};
    },
    async session({ token, session }) {
      // console.log("SESSION callback", { token, session });
      if (token.sub && session.user) {
        session.user.id = token.sub;
        session.user.role = token.role as UserRole;
      }
      (session as any).accessToken = token.accessToken;
      (session as any).refreshToken = token.refreshToken;
      (session as any).accessTokenExpires = token.accessTokenExpires;
      (session as any).refreshTokenExpires = token.refreshTokenExpires;

      return session;
    },
  },
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 }, // 7 days
  ...authConfig,
});
