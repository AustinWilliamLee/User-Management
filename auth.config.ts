import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import { LoginSchema } from "@/schemas";
import { getUserByEmail } from "@/data/user";
import bcrypt from "bcryptjs";

export default {
  secret: process.env.AUTH_SECRET,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      async authorize(credentials) {
        const validatedFields = LoginSchema.safeParse(credentials);
        if (!validatedFields.success) {
          throw new Error("Invalid fields"); // instead of null
        }

        const { email, password } = validatedFields.data;
        const user = await getUserByEmail(email);
        if (!user || !user.password) {
          throw new Error("No user found");
        }

        const passwordsMatch = await bcrypt.compare(password, user.password);
        // Return user on success, or null on failure
        if (passwordsMatch) {
          console.log("authorize called with:", credentials);
          console.log("found user:", user);
          console.log("passwords match:", passwordsMatch);
          return {
            ...user,
            id: user.id.toString(),
          };
        }
        // Return null for invalid password
        return null;
      },
    })
  ],
} satisfies NextAuthConfig