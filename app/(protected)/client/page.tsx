"use client";

import { UserInfo } from "@/components/user-info";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useSession } from "next-auth/react";
import { useEffect } from "react";

function useAutoRefreshToken() {
  const { data: session, update } = useSession();
  console.log(" Session in client:", session);
  
  useEffect(() => {
    if (!session?.accessTokenExpires) return;

    const expiresAt = session.accessTokenExpires * 1000; // ms
    const now = Date.now();
    const timeout = expiresAt - now - 5000; // refresh 5s before expiry

    if (timeout > 0) {
      const timer = setTimeout(async () => {
        console.log("🔄 Refreshing session...");
        await update(); // calls jwt() → refresh if needed
      }, timeout);

      return () => clearTimeout(timer);
    }
  }, [session, update]);
}

const ClientPage = () => {
  const user = useCurrentUser();
  const { data: session, status } = useSession();
  useAutoRefreshToken();
  if (status === "loading") return <p>Loading...</p>;
  if (!session) return <p>Not logged in</p>;
  
  return (
    <>
      <UserInfo
        label="📱 Client component"
        user={{
          ...user,
          role: user?.role?.name, 
        }}
      />
      {/* <pre>{JSON.stringify(session, null, 2)}</pre> */}
    </>
  );
}

export default ClientPage;