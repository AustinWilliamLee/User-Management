import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

// GET all permissions
export async function GET() {
    try {
        if (!(await can("PERMISSION_LIST"))) {
            return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        }

        const permissions = await db.permission.findMany({
            orderBy: {
                id: "desc"
            },
        });
        return NextResponse.json({
            success: true,
            message: "Permissions fetched successfully",
            data: permissions,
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

// CREATE new permission
export async function POST(req: Request) {
    try {
        if (!(await can("PERMISSION_CREATE"))) {
            return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        }

        const { name } = await req.json();
        if (!name) {
            return NextResponse.json(
                { success: false, message: "Permission name is required" },
                { status: 400 }
            );
        }

        const permission = await db.permission.create({ data: { name } });
        return NextResponse.json(
            {
                success: true,
                message: "Permission created successfully",
                data: permission,
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        if (error instanceof Error) {
            return NextResponse.json(
                { success: false, message: error.message || "Failed to create permission" },
                { status: 500 }
            );
        }
        return NextResponse.json(
            { success: false, message: "An unknown error occurred" },
            { status: 500 }
        );
    }
}
