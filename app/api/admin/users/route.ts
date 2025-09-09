import { db } from "@/lib/db";
import { NextResponse } from "next/server";

// ✅ GET all users
export async function GET() {
  try {
    const users = await db.user.findMany({
      include: { roles: { include: { role: true } } },
    });

    return NextResponse.json({
      success: true,
      message: "Users fetched successfully",
      data: users,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch users" },
      { status: 500 }
    );
  }
}

// ✅ CREATE user
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, name, password, status, roleIds } = body;

    const user = await db.user.create({
      data: {
        email,
        name,
        password,
        status,
        roles: {
          create: roleIds?.map((rid: number) => ({ roleId: rid })),
        },
      },
      include: { roles: { include: { role: true } } },
    });

    return NextResponse.json({
      success: true,
      message: "User created successfully",
      data: user,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to create user" },
      { status: 500 }
    );
  }
}
