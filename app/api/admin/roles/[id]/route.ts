import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

// Define the params shape
type Params = { id: number };

// GET role
export async function GET(req: Request, { params }: { params: Promise<Params> }) {
    try {
        // if (!(await can("role:read"))) {
        //     return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
        // }
        const resolvedParams = await params;

        const role = await db.role.findUnique({
            where: { id: Number(resolvedParams.id) },
            include: { permissions: { include: { permission: true } } },
        });

        if (!role) {
            return NextResponse.json(
                { success: false, message: "Role not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Permission fetched successfully",
            data: role,
        });

    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "Failed to fetch role" },
            { status: 500 }
        );
    }
}

// UPDATE role
export async function PUT(req: Request, { params }: { params: Promise<Params> }) {
    try {

        // if (!(await can("role:update"))) {
        //     return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
        // }
        const resolvedParams = await params;

        const body = await req.json();
        const { name, permissionIds } = body;

        const role = await db.role.update({
            where: { id: Number(resolvedParams.id) },
            data: {
                name,
                permissions: {
                    deleteMany: {},
                    create: permissionIds?.map((pid: number) => ({ permissionId: pid })),
                },
            },
            include: { permissions: { include: { permission: true } } },
        });

        if (!role) {
            return NextResponse.json(
                { success: false, message: "Role not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Role updated successfully",
            data: role,
        });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "Failed to fetch role" },
            { status: 500 }
        );
    }
}

// DELETE role
export async function DELETE(req: Request, { params }: { params: Promise<Params> }) {
    try {

        // if (!(await can("role:delete"))) {
        //     return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
        // }
        const resolvedParams = await params;

        await db.role.delete({ where: { id: Number(resolvedParams.id) } });
        return NextResponse.json({
            success: true,
            message: "Role deleted successfully",
        });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "Failed to delete role" },
            { status: 500 }
        );
    }
}
