import NextAuth from "next-auth"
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
    signOut: "/auth/login",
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
      // console.log("JWT callback called with:", { token, user });

      // On first login → generate tokens
      if (user) {
        const existingUser = await getUserById(Number(user.id));

        const newTokens = await generateTokens(Number(user.id));

        if (user.id) {
          token.sub = user.id.toString();
        }
        token.accessToken = newTokens.accessToken ?? "";
        token.refreshToken = newTokens.refreshToken ?? "";
        token.accessTokenExpires = newTokens.accessTokenExpires ?? 0;
        token.refreshTokenExpires = newTokens.refreshTokenExpires ?? 0;;

        // Latest role
        const latestRole = existingUser?.roles.sort((a, b) => b.role.id - a.role.id)[0]?.role;
        token.role = latestRole;

        // Permissions inserted into token for convenience
        const permissions = existingUser?.roles.flatMap(r =>
          r.role.permissions.map(p => p.permission.name)
        ) ?? [];
        token.permissions = [...new Set(permissions)];

        return token;
      }

      const now = Math.floor(Date.now() / 1000);

      // If access token still valid
      if (typeof token.accessTokenExpires == 'number' && now < token.accessTokenExpires) {
        return token;
      }

      // Refresh valid → generate new access
      if (token.refreshToken && typeof token.refreshTokenExpires == 'number' && now < token.refreshTokenExpires) {
        const dbRefresh = await verifyRefreshToken(Number(token.sub), token.refreshToken as string);
        if (dbRefresh) {
          const newTokens = await generateTokens(Number(token.sub), { onlyAccess: true });
          token.accessToken = newTokens.accessToken ?? "";
          token.accessTokenExpires = newTokens.accessTokenExpires ?? 0;

          return {
            ...token,
            accessToken: newTokens.accessToken,
            accessTokenExpires: newTokens.accessTokenExpires,
          };
        };
      }
      // Refresh expired → revoke & force logout
      if (token.sub) {
        await revokeUserTokens(Number(token.sub));
      }
      return {
        ...token,
        accessToken: '',
        refreshToken: '',
        accessTokenExpires: 0,
        refreshTokenExpires: 0,
        sub: token.sub || '',
        role: null,
        permissions: [],
      };
    },
    async session({ token, session }) {
      if (token.sub) {
        session.user.id = token.sub;
      }

      // Expose tokens and role on the session object
      session.user.role = token.role || null;
      (session.user as any).permissions = token.permissions ?? [];
      (session as any).accessToken = token.accessToken;
      (session as any).refreshToken = token.refreshToken;
      (session as any).accessTokenExpires = token.accessTokenExpires;
      (session as any).refreshTokenExpires = token.refreshTokenExpires;

      return session;
    },
  },
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  ...authConfig,
});
