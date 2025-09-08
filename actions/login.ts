"use server";

import * as z from "zod";
import { AuthError } from "next-auth";

import { signIn } from "@/auth";
import { LoginSchema } from "@/schemas";
import { getUserByUsername } from "@/data/user";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const login = async (
  values: z.infer<typeof LoginSchema>
) => {
  // Step 1: Validate fields
  const validatedFields = LoginSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  // Step 2: Check DB connection
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    return { error: "Database connection failed. Try again later!" };
  }

  const { username, password } = validatedFields.data;

  const existingUser = await getUserByUsername(username);
  console.log("existingUser", existingUser);

  try {
    if (!existingUser || !existingUser.username || !existingUser.password) {
      return { error: "User ID doesn't exist!" }
    }

    if (existingUser.status == "INACTIVE") {
      return { error: "User can't access to login." }
    }

    await signIn("credentials", {
      username,
      password,
      redirect: false,
    })
    return {
      success: true,
      message: "Login Successful!"
    };

  } catch (error) {
    console.log("Error during signIn:", error);

    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid credentials!" }
        default:
          return { error: error.message || "Error logging in!" }
      }
    }

    throw error;
  }
};
