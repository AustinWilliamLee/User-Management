import { db } from "@/lib/db";
import { NextResponse } from "next/server";


// GET 
export async function GET() {

    try{
        const reports = await db.report.findMany({
        orderBy: {
            id: "desc"
        },
    })
    return NextResponse.json({
        success:true,
        message : "Report fetched successful",
        data  : reports
    });
    }catch (error : any){
        return NextResponse.json(
            {success : false ,
            message : error.message || "Failed to report"
            },
            {status : 500}
        );
    }
}

//post
export async function POST(req : Request){
    try{
       const {title , report} = await req.json();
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
        const reports = await db.report.create({
            data: {
                title,
                report
            }
        })
        return NextResponse.json({
            success:true,
            message: "Report created successfully",
            data : reports
        });

    }catch(error : any) {
        return NextResponse.json(
            {success : false, message : error.message || "Failed to created report"},
            {status:500}
        );
    }

}