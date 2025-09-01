'use client';

import { SessionProvider } from "next-auth/react";
import { Loader } from '@/components/Loader';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useAuthStore } from "@/store/useAuthStore";
import { type Session } from "next-auth";

export default function AppShell({ children, session }: { children: React.ReactNode, session: Session }) {
  const [loading, setLoading] = useState(true);
  const [queryClient] = useState(() => new QueryClient());
  const setSession = useAuthStore((state) => state.setSession);

  useEffect(() => {
    const timeout = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    // This effect runs whenever the session changes or on page load
    if (session && session.user && session.user.id) {
      setSession({
        userId: session.user.id,
        role: session.user.role,
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        accessTokenExpires: session.accessTokenExpires,
        refreshTokenExpires: session.refreshTokenExpires,
      });
    }
  }, [session, setSession]);

  if (loading) return <Loader />;

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider session={session}>
        {children}
      </SessionProvider>
    </QueryClientProvider>
  );
}
