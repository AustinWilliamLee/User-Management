import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { UserRole } from "@prisma/client";

interface AuthState {
    userId: string | null;
    role: UserRole | null;
    accessToken: string | null;
    refreshToken: string | null;
    accessTokenExpires: number | null;
    refreshTokenExpires: number | null;
    setSession: (session: {
        userId: string;
        role: UserRole;
        accessToken: string;
        refreshToken: string;
        accessTokenExpires: number;
        refreshTokenExpires: number;
    }) => void;
    clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            userId: null,
            role: null,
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
                }),
        }),
        {
            name: "auth-storage",
            storage: createJSONStorage(() => localStorage),
        }
    )
);
