import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding database with users, roles, and permissions...");

    // ------------------
    // 1. Create Default Roles
    // ------------------
    const adminRole = await prisma.role.upsert({
        where: { name: "ADMIN" },
        update: {},
        create: {
            name: "ADMIN",
        },
    });

    const userRole = await prisma.role.upsert({
        where: { name: "USER" },
        update: {},
        create: {
            name: "USER",
        },
    });

    console.log("✅ Roles seeded:", { adminRole, userRole });

    // ------------------
    // 2. Create Permissions for all modules
    // ------------------
    const permissions = [
        { name: "user.create" },
        { name: "user.read" },
        { name: "user.update" },
        { name: "user.delete" },
        { name: "role.create" },
        { name: "role.read" },
        { name: "role.update" },
        { name: "role.delete" },
        { name: "permission.read" },
        { name: "permission.create" },
        { name: "permission.update" },
        { name: "permission.delete" },
    ];

    // Use Promise.all to create all permissions concurrently
    const createdPermissions = await Promise.all(
        permissions.map((p) =>
            prisma.permission.upsert({
                where: { name: p.name },
                update: {},
                create: {
                    name: p.name,
                },
            })
        )
    );

    console.log(`✅ ${createdPermissions.length} Permissions seeded.`);

    // ------------------
    // 3. Link Permissions to Roles
    // ------------------

    // The ADMIN role gets all permissions
    const adminPermissionsToLink = createdPermissions.map((p) => ({
        roleId: adminRole.id,
        permissionId: p.id,
    }));

    await prisma.rolePermission.createMany({
        data: adminPermissionsToLink,
        skipDuplicates: true, // Prevents errors if permissions are already linked
    });

    console.log("✅ All permissions linked to ADMIN role.");

    // The USER role gets a limited set of permissions
    const userPermissionsToLink = createdPermissions
        .filter((p) => p.name === "user.read")
        .map((p) => ({
            roleId: userRole.id,
            permissionId: p.id,
        }));

    await prisma.rolePermission.createMany({
        data: userPermissionsToLink,
        skipDuplicates: true,
    });

    console.log("✅ Limited permissions linked to USER role.");

    // ------------------
    // 4. Create Users and Link to Roles
    // ------------------
    const adminPassword = await bcrypt.hash("Admin@123", 10);
    const userPassword = await bcrypt.hash("User@123", 10);

    // Create Admin User and link to ADMIN role
    const adminUser = await prisma.user.upsert({
        where: { email: "admin@example.com" },
        update: {},
        create: {
            name: "Admin User",
            email: "admin@example.com",
            password: adminPassword,
            roles: {
                create: {
                    roleId: adminRole.id,
                },
            },
        },
        include: {
            roles: true, // Include the roles relation to show the link
        },
    });

    // Create Normal User and link to USER role
    const normalUser = await prisma.user.upsert({
        where: { email: "user@example.com" },
        update: {},
        create: {
            name: "Normal User",
            email: "user@example.com",
            password: userPassword,
            roles: {
                create: {
                    roleId: userRole.id,
                },
            },
        },
        include: {
            roles: true,
        },
    });

    console.log("✅ Users seeded and linked to roles.");
    console.log({ adminUser, normalUser });
}

main()
    .then(() => {
        console.log("🎉 Database seeded successfully!");
    })
    .catch((e) => {
        console.error("❌ Error seeding database:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
