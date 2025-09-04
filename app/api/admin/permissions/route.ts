import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

// GET permissions
export async function GET() {
    if (!(await can("permission:browse"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }

    const permissions = await db.permission.findMany();
    return NextResponse.json(permissions);
}

// CREATE permission
export async function POST(req: Request) {
    if (!(await can("permission:create"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }

    const body = await req.json();
    const { name } = body;

    const permission = await db.permission.create({
        data: { name },
    });

    return NextResponse.json(permission, { status: 201 });
}
