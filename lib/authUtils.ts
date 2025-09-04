import { db } from "@/lib/db";
import { currentUser } from "./auth";
import { getUserById } from "@/data/user";
/**
 * Check if user has a given role
 */

export async function hasRole(roleName: string): Promise<boolean> {
    const authUser = await currentUser();
    const user = await db.user.findUnique({
        where: { id: Number(authUser?.id) },
        include: { roles: { include: { role: true } } },
    });

    if (!user) return false;
    return user.roles.some((ur) => ur.role.name === roleName);
}

/**
 * Check if user has a given permission
 */
export async function can(permissionName: string): Promise<boolean> {
    const authUser = await currentUser();

    const user = await getUserById(Number(authUser?.id));

    if (!user) return false;

    return user.roles.some((ur) =>
        ur.role.permissions.some((rp) => rp.permission.name === permissionName)
    );
}
