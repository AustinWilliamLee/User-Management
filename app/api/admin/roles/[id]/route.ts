import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

interface Params {
    params: { id: string };
}

// GET role
export async function GET(req: Request, { params }: Params) {
    if (!(await can("role:read"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    const role = await db.role.findUnique({
        where: { id: Number(params.id) },
        include: { permissions: { include: { permission: true } } },
    });
    return NextResponse.json(role);
}

// UPDATE role
export async function PUT(req: Request, { params }: Params) {
    if (!(await can("role:update"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    const body = await req.json();
    const { name, permissionIds } = body;

    const role = await db.role.update({
        where: { id: Number(params.id) },
        data: {
            name,
            permissions: {
                deleteMany: {},
                create: permissionIds?.map((pid: number) => ({ permissionId: pid })),
            },
        },
        include: { permissions: { include: { permission: true } } },
    });

    return NextResponse.json(role);
}

// DELETE role
export async function DELETE(req: Request, { params }: Params) {
    if (!(await can("role:delete"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    await db.role.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({ message: "Role deleted" });
}
