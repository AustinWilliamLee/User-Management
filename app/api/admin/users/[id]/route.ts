import { db } from "@/lib/db";
import { NextResponse } from "next/server";

interface Params {
  params: { id: string };
}

// GET user by ID
export async function GET(req: Request, { params }: Params) {
  try {
    const user = await db.user.findUnique({
      where: { id: Number(params.id) },
      include: { roles: { include: { role: true} } },
    });

    if (!user) {
      return NextResponse.json(
        { success: false,
         message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch user" },
      { status: 500 }
    );
  }
}

// UPDATE user
export async function PUT(req: Request, { params }: Params) {
  try {
    const body = await req.json();
    const { name, email, password, status, roleIds } = body;

    const user = await db.user.update({
      where: { id: Number(params.id) },
      data: {
        name,
        email,
        ...(password ? { password } : {}), 
        status,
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
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update user" },
      { status: 500 }
    );
  }
}

//  DELETE user
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const userId = Number(id);

    await db.userRole.deleteMany({
      where: { userId },
    });

    const user = await db.user.delete({
      where: { id: userId },
      select: { id: true, email: true }, 
    });

    return NextResponse.json( { 
      success : true ,
      message:"User deleted successfully"
     });
  } catch (error :any) {
    return NextResponse.json(
      { success : false , message: error.message || "Failed to delete user"},
      { status: 500 }
    );
  }
}