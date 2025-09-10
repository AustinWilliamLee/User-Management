import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET a role by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);
    if (isNaN(id)) return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });

    const role = await db.role.findUnique({
      where: { id },
      include: { permissions: { include: { permission: true } } },
    });

    if (!role) {
      return NextResponse.json({ success: false, message: "Role not found" }, { status: 404 });
    }

    return NextResponse.json({ 
       success: true,
       message: "Role fetched successfully",
       data: role
         });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || "Failed to fetch role" }, { status: 500 });
  }
}

// PUT update role
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);
    if (isNaN(id)) return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });

    const { name, permissionIds } = await req.json();
    if (!name) return NextResponse.json({ success: false, message: "Role name is required" }, { status: 400 });

    // Filter out invalid permission IDs
    const validPermissionIds = Array.isArray(permissionIds)
      ? permissionIds.filter((pid) => typeof pid === "number" && pid != null)
      : [];

    const role = await db.role.update({
      where: { id },
      data: {
        name,
        permissions: {
          deleteMany: {},
          ...(validPermissionIds.length && { create: validPermissionIds.map(pid => ({ permissionId: pid })) }),
        },
      },
      include: { permissions: { include: { permission: true } } },
    });

    return NextResponse.json({
       success: true,
       message: "Role updated successfully",
      data: role
         });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || "Failed to update role" }, { status: 500 });
  }
}


// DELETE a role


export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (isNaN(id)) {
    return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
  }

  try {
    // Check if role exists
    const role = await db.role.findUnique({ where: { id } });
    if (!role) {
      return NextResponse.json({ success: false, message: "Role not found" }, { status: 404 });
    }

    // Delete all related permissions first
    await db.rolePermission.deleteMany({ where: { roleId: id } });

    // Then delete the role
    await db.role.delete({ where: { id } });

    return NextResponse.json({ 
      success: true,
      message: "Role and related permissions deleted successfully"
     });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ 
      success: false,
      message: error.message || "Failed to delete role" }, 
      { status: 500 });
  }
}


