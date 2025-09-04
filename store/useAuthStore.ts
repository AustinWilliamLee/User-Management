import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface AuthState {
    userId: string | null;
    role: { id: number; name: string } | null;
    permissions: string[];
    accessToken: string | null;
    refreshToken: string | null;
    accessTokenExpires: number | null;
    refreshTokenExpires: number | null;
    setSession: (session: {
        userId: string;
        role: { id: number; name: string } | null;
        accessToken: string;
        refreshToken: string;
        accessTokenExpires: number;
        refreshTokenExpires: number;
        permissions: string[],
    }) => void;
    clearSession: () => void;
    hasRole: (role: string) => boolean;
    hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            userId: null,
            role: null,
            permissions: [],
            accessToken: null,
            refreshToken: null,
            accessTokenExpires: null,
            refreshTokenExpires: null,
            setSession: (session) => set({ ...session }),
            clearSession: () =>
                set({
                    userId: null,
                    role: null,
                    accessToken: null,
                    refreshToken: null,
                    accessTokenExpires: null,
                    refreshTokenExpires: null,
                    permissions: [],
                }),
            hasRole: (roleName: string) => get().role?.name === roleName,
            hasPermission: (permission) => {
                const perms = get().permissions;
                return perms.includes(permission) || perms.includes("*");
            }
        }),
        {
            name: "auth-storage",
            storage: createJSONStorage(() => localStorage),
        }
    )
);
