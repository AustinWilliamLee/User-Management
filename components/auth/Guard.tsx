"use client";
import { ReactNode } from "react";
import { useAuthStore } from "@/store/useAuthStore";

interface GuardProps {
  permission?: string;
  role?: string;
  children: ReactNode;
  fallback?: ReactNode; // default fallback = null
}

export function Guard({ permission, role, children, fallback = null }: GuardProps) {
  const { hasPermission, hasRole } = useAuthStore();
  
  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>;
  }

  if (role && !hasRole(role as any)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
