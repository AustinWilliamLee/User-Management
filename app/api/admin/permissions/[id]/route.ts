import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";
type Params = { id: string };


export async function GET(request: Request, { params }: { params: Params }) {
    try {
        if (!(await can("USER_VIEW"))) {
            return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
        }

        const permission = await db.permission.findUnique({
            where: { id: Number(params.id) },
        });

        if (!permission) {
            return NextResponse.json(
                { success: false, message: "Permission not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Permission fetched successfully",
            data: permission,
        });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return NextResponse.json(
                { success: false, message: error.message || "Failed to fetch permissions" },
                { status: 500 }
            );
        }
        return NextResponse.json(
            { success: false, message: "An unknown error occurred" },
            { status: 500 }
        );
    }
}

export async function PUT(req: Request, { params }: { params: Params }) {
    if (!(await can("USER_UPDATE"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }

    try {
        const { name } = await req.json();

        if (!name) {
            return NextResponse.json(
                { success: false, message: "Name is required" },
                { status: 400 }
            );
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
    } catch (error: unknown) {
        if (error instanceof Error) {
            return NextResponse.json(
                { success: false, message: error.message || "Failed to update permission" },
                { status: 500 }
            );
        }
        return NextResponse.json(
            { success: false, message: "An unknown error occurred" },
            { status: 500 }
        );
    }
}

export async function DELETE(req: Request, { params }: { params: Params }) {
    if (!(await can("USER_DELETE"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    try {
        await db.permission.delete({
            where: { id: Number(params.id) },
        });

        return NextResponse.json({
            success: true,
            message: "Permission deleted successfully",
        });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return NextResponse.json(
                { success: false, message: error.message || "Failed to delete permission" },
                { status: 500 }
            );
        }
        return NextResponse.json(
            { success: false, message: "An unknown error occurred" },
            { status: 500 }
        );
    }
}



