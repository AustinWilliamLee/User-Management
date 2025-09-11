import { privateRoutes } from "@/routes";
import { Metadata } from "next";
import Role from "./Role";

export function generateMetadata(): Metadata{
    return {
        title: `${privateRoutes.roles.name}- ${process.env.NEXT_PUBLIC_APP_NAME || 'CHID CMS SYSTEM'}`
    };
}

export default function rolePages(){
    return <Role/>
}
