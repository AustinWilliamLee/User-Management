import { create } from "zustand";
import { permissionService } from "@/services/permissionService";
import type { Permission } from "@prisma/client";

interface PermissionState {
    permissions: Permission[];
    loading: boolean;
    error: string | null;

    fetchPermissions: () => Promise<{ success: boolean; message: string }>;
    addPermission: (data: Partial<Permission>) => Promise<{ success: boolean; message: string }>;
    updatePermission: (
        id: number,
        data: Partial<Permission>
    ) => Promise<{ success: boolean; message: string }>;
    deletePermission: (id: number) => Promise<{ success: boolean; message: string }>;
}


export const usePermissionStore = create<PermissionState>((set) => ({
    permissions: [],
    loading: false,
    error: null,

    fetchPermissions: async () => {
        set({ loading: true, error: null });
        try {
            const res = await permissionService.getAll();
            set({ permissions: res.data ?? [], loading: false });
            return { success: res.success, message: res.message };
        } catch (error: unknown) {
            if (error instanceof Error) {
                set({ loading: false, error: error.message });
                return { success: false, message: error.message };
            } else {
                const errorMessage = "An unknown error occurred.";
                set({ loading: false, error: errorMessage });
                return { success: false, message: errorMessage };
            }
        }
    },

    addPermission: async (data) => {
        set({ loading: true, error: null });
        try {
            const res = await permissionService.create(data);
            if (res.success && res.data) {
                set((state) => ({
                    permissions: [...state.permissions, res.data as Permission],
                    loading: false,
                }));
            } else {
                set({ loading: false });
            }
            return { success: res.success, message: res.message };
        } catch (error: unknown) {
            if (error instanceof Error) {
                set({ loading: false, error: error.message });
                return { success: false, message: error.message };
            } else {
                const errorMessage = "An unknown error occurred.";
                set({ loading: false, error: errorMessage });
                return { success: false, message: errorMessage };
            }
        }
    },

    updatePermission: async (id, data) => {
        set({ loading: true, error: null });
        try {
            const res = await permissionService.update(id, data);
            if (res.success && res.data) {
                set((state) => ({
                    permissions: state.permissions.map((p) =>
                        p.id === id ? (res.data as Permission) : p
                    ),
                    loading: false,
                }));
            } else {
                set({ loading: false });
            }
            return { success: res.success, message: res.message };
        } catch (error: unknown) {
            if (error instanceof Error) {
                set({ loading: false, error: error.message });
                return { success: false, message: error.message };
            } else {
                const errorMessage = "An unknown error occurred.";
                set({ loading: false, error: errorMessage });
                return { success: false, message: errorMessage };
            }
        }
    },

    deletePermission: async (id) => {
        set({ loading: true, error: null });
        console.log("store id", id);

        try {
            const res = await permissionService.remove(id);
            if (res.success) {
                set((state) => ({
                    permissions: state.permissions.filter((p) => p.id !== id),
                    loading: false,
                }));
            } else {
                set({ loading: false });
            }
            return { success: res.success, message: res.message };
        } catch (error: unknown) {
            if (error instanceof Error) {
                set({ loading: false, error: error.message });
                return { success: false, message: error.message };
            } else {
                const errorMessage = "An unknown error occurred.";
                set({ loading: false, error: errorMessage });
                return { success: false, message: errorMessage };
            }
        }
    },
}));
