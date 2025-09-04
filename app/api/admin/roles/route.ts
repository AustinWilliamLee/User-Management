import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

// GET all roles
export async function GET() {
    if (!(await can("role:browse"))) {
        return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }

    const roles = await db.role.findMany({
        include: { permissions: { include: { permission: true } } },
    });
    return NextResponse.json(roles);
}

// CREATE role
export async function POST(req: Request) {
    if (!(await can("role:create"))) {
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

    return NextResponse.json(role, { status: 201 });
}
