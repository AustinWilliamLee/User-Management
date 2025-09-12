import { can } from "@/lib/authUtils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

type Params = { id: string };

// GET single user
export async function GET(req: Request, { params }: { params: Promise<Params> }) {
  try {
    if (!(await can("USER_VIEW"))) {
      return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    const resolvedParams = await params;

    const user = await db.user.findUnique({
      where: { id: Number(resolvedParams.id) },
      include: {
        roles: {
          include: {
            role: { include: { permissions: { include: { permission: true } } } },
          },
        },
      },
    });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message || "Failed to fetch user" },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { success: false, message: "An unknown error occurred" },
      { status: 500 }
    );
  }
}

// UPDATE user
export async function PUT(req: Request, { params }: { params: Promise<Params> }) {
  try {
    if (!(await can("USER_UPDATE"))) {
      return NextResponse.json({ error: "Forbidden: Permission denied" }, { status: 403 });
    }
    const resolvedParams = await params;

    const body = await req.json();
    const { username ,email, name,password, roleIds , status} = body;

    const user = await db.user.update({
      where: { id: Number(resolvedParams.id) },
      data: {
        username,
        email,
        name,
        status,
        password,
        roles: {
          deleteMany: {}, 
          create: roleIds?.map((rid: number) => ({ roleId: rid })),
        },
      },
      include: { roles: { include: { role: true } } },
    });

    return NextResponse.json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message || "Failed to update user" },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { success: false, message: "An unknown error occurred" },
      { status: 500 }
    );
  }
}

// DELETE user
export async function DELETE(req: Request, { params }: { params: Params }) {
  try {
    if (!(await can("USER_DELETE"))) {
      return NextResponse.json(
        { success: false, message: "Forbidden: Permission denied" },
        { status: 403 }
      );
    }

    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid user ID" },
        { status: 400 }
      );
    }

    // Optional: check if user exists
    const user = await db.user.findUnique({ where: { id } });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Delete related roles first if there are FK constraints
    await db.userRole.deleteMany({ where: { userId: id } });

    // Then delete the user
    await db.user.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error: any) {
    console.error("Delete user error:", error); // log the Prisma error
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete user" },
      { status: 500 }
    );
  }
}
