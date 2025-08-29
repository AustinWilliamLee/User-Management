import { db } from "@/lib/db";

export const getUserByEmail = async (email: string) => {
  try {
    const user = await db.user.findUnique({ where: { email } });

    return user;
  } catch {
    return null;
  }
};

export const getUserById = async (id: number) => {
  try {
    const user = await db.user.findUnique({
      where: { id: id },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });

    return user;
  } catch {
    return null;
  }
};