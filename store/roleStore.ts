import { create } from "zustand";
import { roleService } from "@/services/roleService";
import { Role } from "@prisma/client";
import { userService } from "@/services/userService";

interface RoleState {
    roles: Role[];
    loading: boolean;
    error: string | null;

    fetchRoles: () => Promise<{ success: boolean; message: string }>;
    addRole: (data: Partial<Role> & { permissionIds?: number[] }) => Promise<{ success: boolean; message: string }>;
    updateRole: (id: number, data: Partial<Role> & { permissionIds?: number[] }) => Promise<{ success: boolean; message: string }>;
    deleteRole: (id: number) => Promise<{ success: boolean; message: string }>;
}

export const useRoleStore = create<RoleState>((set) => ({
    roles: [],
    loading: false,
    error: null,

    fetchRoles: async () => {
        set({ loading: true, error: null });
        try {
            const res = await roleService.getAll();
            set({ roles: res.data ?? [], loading: false });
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

    addRole: async (data) => {
        set({ loading: true, error: null });
        try {
            const res = await roleService.create(data);
            if (res.success && res.data) {
                set((state) => ({
                    roles: [...state.roles, res.data as Role],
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

    updateRole: async (id, data) => {
        set({ loading: true, error: null });
        try {
            const res = await roleService.update(id, data);
            if (res.success && res.data) {
                set((state) => ({
                    roles: state.roles.map((p) =>
                        p.id === id ? (res.data as Role) : p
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

    deleteRole: async (id) => {
        set({ loading: true, error: null });
        try {
            const res = await roleService.remove(id);
            if (res.success) {
                set((state) => ({
                    roles: state.roles.filter((p) => p.id !== id),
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
