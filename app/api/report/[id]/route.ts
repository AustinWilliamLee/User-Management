import { db } from "@/lib/db";
import { NextResponse } from "next/server";

interface Params{
    params  : {id :string}
}

export async function Get( {params} : Params){
    try{
        const report = await db.report.findUnique({
            where : {id : Number(params.id)}
        });

        if(!report){
            return NextResponse.json(
                {success : false , message : "report not found"},
                {status : 404}
            );
        }
        return NextResponse.json({
            success : true,
            message : "Report fetched successfully",
            data : report,
        });
    }catch (error :any){
        return NextResponse.json(
            {successs : false , message : error.message || "Failed to fetch report"},
            {status:500}
        );
    }

}

//update
export async function PUT(req : Request , {params} : Params){
     try{
        const {body} = await req.json();
     const {title, report , status} = body;
       if (!title) {
            return NextResponse.json(
                { success: false, message: "title is required" },
                { status: 400 }
            );
        }
        if (!report) {
            return NextResponse.json(
                { success: false, message: " report is required" },
                { status: 400 }
            );
        }
        const updated = await db.report.update({
            where: {id : Number(params.id)},
            data : {
                title,
                report,
                status
            }
        });
          return NextResponse.json({
            success: true,
            message: "Permission updated successfully",
            data: updated,
        });
     }catch(error :any){
        return NextResponse.json(
      { success: false, message: error.message || "Failed to delete user" },
      { status: 500 }
    );
     }
}

