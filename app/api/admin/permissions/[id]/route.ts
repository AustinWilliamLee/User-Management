import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

// Define the params shape
type Params = { id: string };

// GET one permission
export async function GET({ params }: { params: Promise<Params> }) {
    try {
        if (!(await can("USER_VIEW"))) {
            return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
        }
        const resolvedParams = await params;

        const permission = await db.permission.findUnique({
            where: { id: Number(resolvedParams.id) },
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

// UPDATE permission
export async function PUT(req: Request, { params }: { params: Promise<Params> }) {
    if (!(await can("USER_UPDATE"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    const resolvedParams = await params;

    console.log('req params', resolvedParams);
    try {
        const resolvedParams = await params;
        const { name } = await req.json();

        if (!name) {
            return NextResponse.json(
                { success: false, message: "Name is required" },
                { status: 400 }
            );
        }

        const updated = await db.permission.update({
            where: { id: Number(resolvedParams.id) },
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

// DELETE permission
export async function DELETE(req: Request, { params }: { params: Promise<Params> }) {
    if (!(await can("USER_DELETE"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    try {
        const resolvedParams = await params;

        await db.permission.delete({
            where: { id: Number(resolvedParams.id) },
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
