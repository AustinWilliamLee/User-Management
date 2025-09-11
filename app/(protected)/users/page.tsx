import { Metadata } from "next";
import User from "./User";
import { privateRoutes } from "@/routes";




export function generateMetadata(): Metadata {
  return {
    title: `${privateRoutes.permissions.name} - ${process.env.NEXT_PUBLIC_APP_NAME || 'CHID CMS System'}`,
  };
}

export default function userPages(){
    return <User/>
}