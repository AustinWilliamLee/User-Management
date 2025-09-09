import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

// GET all users
export async function GET() {
    try {
        if (!(await can("USER_LIST"))) {
            return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
        }
        const users = await db.user.findMany({
            include: { roles: { include: { role: true } } },
        });
        return NextResponse.json({
            success: true,
            message: "Users fetched successfully",
            data: users,
        });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return NextResponse.json(
                { success: false, message: error.message || "Failed to fetch users" },
                { status: 500 }
            );
        }
        return NextResponse.json(
            { success: false, message: "An unknown error occurred" },
            { status: 500 }
        );
    }
}

// CREATE user
export async function POST(req: Request) {
    try {
        if (!(await can("USER_CREATE"))) {
            return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
        }
        const body = await req.json();
        const { email, name, password, roleIds } = body;

        const user = await db.user.create({
            data: {
                email,
                name,
                password, // hash in real app
                roles: {
                    create: roleIds?.map((rid: number) => ({
                        roleId: rid,
                    })),
                },
            },
            include: { roles: { include: { role: true } } },
        });

        return NextResponse.json(
            {
                success: true,
                message: "User created successfully",
                data: user,
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        if (error instanceof Error) {
            return NextResponse.json(
                { success: false, message: error.message || "Failed to create user" },
                { status: 500 }
            );
        }
        return NextResponse.json(
            { success: false, message: "An unknown error occurred" },
            { status: 500 }
        );
    }
}
