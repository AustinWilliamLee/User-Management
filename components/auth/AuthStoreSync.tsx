'use client';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { type Session } from 'next-auth';
import { logout } from '@/actions/logout';

export function AuthStoreSync({ session }: { session: Session | null }) {
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);
  // const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();        // invalidate on server
    } finally {
      clearSession();        // always clear client store
    }
  };

  useEffect(() => {
    // 1️⃣ No session → clear store
    if (!session) {
      clearSession();
      return;
    }

    // 2️⃣ Refresh token already expired → force logout
    if (!session.refreshToken || session.refreshTokenExpires === 0) {
      handleLogout();
      return;
    }

    // 3️⃣ Access token missing → also logout
    if (!session.accessToken) {
      handleLogout();
      return;
    }
    // console.log('session', session);

    // Set all session info into Zustand immediately
    setSession({
      userId: session.user.id,
      role: session.user.role,
      permissions: (session.user as any).permissions || [],
      accessToken: session.accessToken!,
      refreshToken: session.refreshToken!,
      accessTokenExpires: session.accessTokenExpires!,
      refreshTokenExpires: session.refreshTokenExpires!,
    });
  }, [session, setSession, clearSession]);

  return null;
}
