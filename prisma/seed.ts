import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding database with users, roles, and permissions...");

    // ------------------
    // 1. Create Default Roles
    // ------------------
    const roles = [
        { name: "ADMIN" },
        { name: "MAKER" },
        { name: "CHECKER" },
        { name: "APPROVER" },
    ];

    const createdRoles = await Promise.all(
        roles.map((r) =>
            prisma.role.upsert({
                where: { name: r.name },
                update: {},
                create: { name: r.name },
            })
        )
    );

    const adminRole = createdRoles.find((r) => r.name === "ADMIN")!;
    const makerRole = createdRoles.find((r) => r.name === "MAKER")!;
    const checkerRole = createdRoles.find((r) => r.name === "CHECKER")!;
    const approverRole = createdRoles.find((r) => r.name === "APPROVER")!;

    console.log(`✅ ${createdRoles.length} Roles seeded.`);

    // ------------------
    // 2. Create Permissions for all modules
    // ------------------
    const permissions = [
        { name: "DASHBOARD_ACCESS" },
        { name: "USER_MANAGEMENT_ACCESS" },
        { name: "USER_LIST" },
        { name: "USER_CREATE" },
        { name: "USER_VIEW" },
        { name: "USER_UPDATE" },
        { name: "USER_DELETE" },
        { name: "ROLE_LIST" },
        { name: "ROLE_CREATE" },
        { name: "ROLE_VIEW" },
        { name: "ROLE_UPDATE" },
        { name: "ROLE_DELETE" },
        { name: "PERMISSION_LIST" },
        { name: "PERMISSION_CREATE" },
        { name: "PERMISSION_VIEW" },
        { name: "PERMISSION_UPDATE" },
        { name: "PERMISSION_DELETE" },
    ];

    const createdPermissions = await Promise.all(
        permissions.map((p) =>
            prisma.permission.upsert({
                where: { name: p.name },
                update: {},
                create: { name: p.name },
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
        skipDuplicates: true,
    });

    console.log("✅ All permissions linked to ADMIN role.");

    // ------------------
    // 4. Create Users and Link to Roles
    // ------------------
    const adminPassword = await bcrypt.hash("Admin@123", 10);
    const makerPassword = await bcrypt.hash("Maker@123", 10);
    const checkerPassword = await bcrypt.hash("Checker@123", 10);
    const approverPassword = await bcrypt.hash("Approver@123", 10);

    // Admin User
    const adminUser = await prisma.user.upsert({
        where: { email: "admin@example.com" },
        update: {},
        create: {
            name: "Admin",
            username: "admin123",
            email: "admin@example.com",
            password: adminPassword,
            roles: {
                create: { roleId: adminRole.id },
            },
        },
        include: { roles: true },
    });

    // Maker User
    const makerUser = await prisma.user.upsert({
        where: { email: "maker@example.com" },
        update: {},
        create: {
            name: "Maker",
            username: "maker123",
            email: "maker@example.com",
            password: makerPassword,
            roles: {
                create: { roleId: makerRole.id },
            },
        },
        include: { roles: true },
    });

    // Checker User
    const checkerUser = await prisma.user.upsert({
        where: { email: "checker@example.com" },
        update: {},
        create: {
            name: "Checker",
            username: "checker123",
            email: "checker@example.com",
            password: checkerPassword,
            roles: {
                create: { roleId: checkerRole.id },
            },
        },
        include: { roles: true },
    });

    // Approver User
    const approverUser = await prisma.user.upsert({
        where: { email: "approver@example.com" },
        update: {},
        create: {
            name: "Approver",
            username: "approver123",
            email: "approver@example.com",
            password: approverPassword,
            roles: {
                create: { roleId: approverRole.id },
            },
        },
        include: { roles: true },
    });

    console.log("✅ Users seeded and linked to roles.");
    console.log({ adminUser, makerUser, checkerUser, approverUser });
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
