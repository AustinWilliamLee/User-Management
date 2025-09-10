import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET all roles
export async function GET() {
  try {
    const roles = await db.role.findMany({
      include: { permissions: { include: { permission: true } } },
    });
    return NextResponse.json({ 
      success: true, 
      data: roles, 
      message: "Roles fetched successfully" });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || "Failed to fetch roles"}, 
      { status: 500 });
  }
}

// POST create role
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, permissionIds } = body;

    if (!name) {
      return NextResponse.json(
        { success: false,
         message: "Role name is required" },
       { status: 400 });
    }

    const role = await db.role.create({
      data: {
        name,
        permissions: permissionIds
          ? { create: permissionIds.map((pid: number) => ({ permissionId: pid })) }
          : undefined,
      },
      include: { permissions: { include: { permission: true } } },
    });

    return NextResponse.json(
      {
         success: true,
         message: "Role created successfully",
          data: role},
         { status: 201 });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || "Failed to create roles"}, { status: 500 });
  }
}
