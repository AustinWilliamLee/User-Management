"use server";

import { currentUser } from "@/lib/auth";

export const admin = async () => {
  const user = await currentUser();

  if (user) {
    return { success: "Allowed Server Action!" };
  }

  return { error: "Forbidden Server Action!" }
};
