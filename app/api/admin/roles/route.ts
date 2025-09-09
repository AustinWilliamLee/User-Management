import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

// GET all roles
export async function GET() {
    try {
        if (!(await can("ROLE_LIST"))) {
            return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
        }

        const roles = await db.role.findMany({
            include: { permissions: { include: { permission: true } } },
        });
        return NextResponse.json({
            success: true,
            message: "Roles fetched successfully",
            data: roles,
        });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return NextResponse.json(
                { success: false, message: error.message || "Failed to fetch roles" },
                { status: 500 }
            );
        }
        return NextResponse.json(
            { success: false, message: "An unknown error occurred" },
            { status: 500 }
        );
    }
}

// CREATE role
export async function POST(req: Request) {
    try {
        if (!(await can("ROLE_CREATE"))) {
            return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
        }
        const body = await req.json();
        const { name, permissionIds } = body;

        const role = await db.role.create({
            data: {
                name,
                permissions: {
                    create: permissionIds?.map((pid: number) => ({
                        permissionId: pid,
                    })),
                },
            },
            include: { permissions: { include: { permission: true } } },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Permission created successfully",
                data: role,
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        if (error instanceof Error) {
            return NextResponse.json(
                { success: false, message: error.message || "Failed to create role" },
                { status: 500 }
            );
        }
        return NextResponse.json(
            { success: false, message: "An unknown error occurred" },
            { status: 500 }
        );
    }
}
