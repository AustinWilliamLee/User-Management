import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { can } from "@/lib/authUtils";
import bcrypt from "bcryptjs"; 
import { success } from "zod";


//  GET all users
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
    const { username,email, name, password, roleIds , status} = body;

    if (!username || !email || !name || !password) {
      return NextResponse.json(
        {success:false, message: "Missing required fields" },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10); 

    const user = await db.user.create({
      data: {
        username,
        email,
        name,
        password : hashedPassword,
        status,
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
    console.error("POST /users error:", error);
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
