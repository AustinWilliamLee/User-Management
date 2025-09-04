import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

interface Params {
    params: { id: string };
}

// GET single user
export async function GET(req: Request, { params }: Params) {
    // if (!(await can("user:read"))) {
    //     return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    // }
    const user = await db.user.findUnique({
        where: { id: Number(params.id) },
        include: {
            roles: {
                include: {
                    role: { include: { permissions: { include: { permission: true } } } },
                },
            },
        },
    });
    return NextResponse.json(user);
}

// UPDATE user
export async function PUT(req: Request, { params }: Params) {
    if (!(await can("user:update"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    const body = await req.json();
    const { email, name, roleIds } = body;

    const user = await db.user.update({
        where: { id: Number(params.id) },
        data: {
            email,
            name,
            roles: {
                deleteMany: {}, // remove old roles
                create: roleIds?.map((rid: number) => ({ roleId: rid })),
            },
        },
        include: { roles: { include: { role: true } } },
    });

    return NextResponse.json(user);
}

// DELETE user
export async function DELETE(req: Request, { params }: Params) {
    if (!(await can("user:delete"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    await db.user.delete({
        where: { id: Number(params.id) },
    });
    return NextResponse.json({ message: "User deleted" });
}
