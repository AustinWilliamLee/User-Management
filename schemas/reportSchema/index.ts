import z from "zod";


export const reportSchema = z.object({
    title : z.string(),
    report: z.string(),
    // status:z.enum(["Pending","Approved", "Reject"]),
});
export type reportSchema = z.infer<typeof reportSchema>;