import { db } from "@/lib/db";

export const getTokenByUserId = async (userId: number) => {
  try {
    const account = await db.userToken.findFirst({
      where: { userId }
    });

    return account;
  } catch {
    return null;
  }
};
