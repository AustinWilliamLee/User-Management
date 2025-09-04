import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

interface Params {
    params: { id: string };
}

// GET permission
export async function GET(req: Request, { params }: Params) {
    if (!(await can("permission:read"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }

    const permission = await db.permission.findUnique({
        where: { id: Number(params.id) },
    });
    return NextResponse.json(permission);
}

// UPDATE permission
export async function PUT(req: Request, { params }: Params) {
    if (!(await can("permission:update"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }

    const body = await req.json();
    const { name } = body;

    const permission = await db.permission.update({
        where: { id: Number(params.id) },
        data: { name },
    });

    return NextResponse.json(permission);
}

// DELETE permission
export async function DELETE(req: Request, { params }: Params) {
    if (!(await can("permission:delete"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }

    await db.permission.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({ message: "Permission deleted" });
}
