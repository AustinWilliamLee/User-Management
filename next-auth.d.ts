import { UserRole } from "@prisma/client";
import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

// Extended User type
export type ExtendedUser = DefaultUser & {
  role: {
    id: number;
    name: UserRole;
    createdAt: Date;
    updatedAt: Date;
  };
};

// Extend next-auth types
declare module "next-auth" {
  interface Session {
    user: ExtendedUser;
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    refreshTokenExpires: number;
  }

  interface User extends ExtendedUser { }
}

declare module "next-auth/jwt" {
  interface JWT {
    user: ExtendedUser;
    sub: string;
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    refreshTokenExpires: number;
  }
}
