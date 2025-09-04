'use client';

import { SessionProvider } from "next-auth/react";
import { Loader } from '@/components/Loader';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AuthStoreSync } from "@/components/auth/AuthStoreSync";
import { type Session } from "next-auth";

interface AppProps {
  children: React.ReactNode;
  session: Session | null; // <- add this
}

export default function AppShell({ children, session }: AppProps) {
  const [loading, setLoading] = useState(true);
  const [queryClient] = useState(() => new QueryClient());

  useEffect(() => {
    const timeout = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timeout);
  }, []);

  if (loading) return <Loader />;

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider session={session}>
        <AuthStoreSync session={session} />
        {children}
      </SessionProvider>
    </QueryClientProvider>
  );
}
