import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

interface Params {
    params: { id: string };
}

// GET one
export async function GET(req: Request, { params }: Params) {
    try {
        // if (!(await can("permission:read"))) {
        //     return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        // }

        const permission = await db.permission.findUnique({
            where: { id: Number(params.id) },
        });

        if (!permission) {
            return NextResponse.json({ success: false, message: "Permission not found" }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            message: "Permission fetched successfully",
            data: permission,
        });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "Failed to fetch permission" },
            { status: 500 }
        );
    }
}

// UPDATE
export async function PUT(req: Request, { params }: Params) {
    try {
        // if (!(await can("permission:update"))) {
        //   return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        // }

        const { name } = await req.json();
        if (!name) {
            return NextResponse.json({ success: false, message: "Name is required" }, { status: 400 });
        }

        const updated = await db.permission.update({
            where: { id: Number(params.id) },
            data: { name },
        });

        return NextResponse.json({
            success: true,
            message: "Permission updated successfully",
            data: updated,
        });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "Failed to update permission" },
            { status: 500 }
        );
    }
}

// DELETE
export async function DELETE(req: Request, { params }: Params) {
    try {
        // if (!(await can("permission:delete"))) {
        //   return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        // }

        await db.permission.delete({ where: { id: Number(params.id) } });

        return NextResponse.json({
            success: true,
            message: "Permission deleted successfully",
        });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "Failed to delete permission" },
            { status: 500 }
        );
    }
}
